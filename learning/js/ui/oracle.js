// The Oracle panel inside a lesson: two quick buttons (hint, explain my error), a chat thread and a text box.
// Presentation + a little session state. The network, the prompt and the key live in js/oracle.js.
import { h, icon, clear, button, mascot } from './components.js';
import { renderMarkdown } from '../content.js';
import { askOracle, getSettings, isConfigured, OracleError } from '../oracle.js';

/** Chat history per lesson key, kept in memory for this page session only. */
const threads = new Map();   // key -> [{ role: 'user' | 'oracle', text, kind?, mishap?, retry? }]

export const ORACLE_SETTINGS_HREF = '#/profile?focus=oracle';

/* --------------------------------------------------------- safe Markdown */

// The model's answer is rendered as Markdown, and Markdown may carry raw HTML. Keep only harmless formatting.
const DROP = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'LINK', 'META', 'BASE', 'FORM', 'INPUT', 'BUTTON', 'TEXTAREA', 'SELECT', 'SVG', 'MATH', 'IMG', 'VIDEO', 'AUDIO', 'CANVAS', 'TEMPLATE', 'NOSCRIPT']);
const KEEP = new Set(['P', 'BR', 'STRONG', 'B', 'EM', 'I', 'U', 'DEL', 'S', 'CODE', 'PRE', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'A', 'SPAN', 'HR', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TH', 'TD', 'DIV', 'SUP', 'SUB']);

function cleanNode(node) {
  for (const child of [...node.childNodes]) {
    if (child.nodeType === 3) continue;
    if (child.nodeType !== 1) { child.remove(); continue; }
    if (DROP.has(child.tagName)) { child.remove(); continue; }
    cleanNode(child);
    if (!KEEP.has(child.tagName)) { child.replaceWith(...child.childNodes); continue; }
    // A link whose target is not http(s)/mailto (javascript:, data:, vbscript:, relative, missing) becomes plain text:
    // keep the words, lose the link.
    if (child.tagName === 'A' && !/^(https?:|mailto:)/i.test((child.getAttribute('href') || '').trim())) { child.replaceWith(...child.childNodes); continue; }
    for (const attr of [...child.attributes]) {
      const n = attr.name.toLowerCase();
      const ok = (n === 'class' && /^[\w\s-]*$/.test(attr.value)) || n === 'data-lang'
        || (child.tagName === 'A' && (n === 'title' || n === 'href' || n === 'target' || n === 'rel'));
      if (!ok) child.removeAttribute(attr.name);
    }
    if (child.tagName === 'A') {
      child.setAttribute('target', '_blank');
      child.setAttribute('rel', 'noopener noreferrer');
    }
  }
}

/** Markdown -> sanitized HTML string. Exported for tests. */
export function safeMarkdown(md) {
  const tpl = document.createElement('template');   // inert: nothing runs or loads while parsing
  tpl.innerHTML = renderMarkdown(md);
  cleanNode(tpl.content);
  return tpl.innerHTML;
}

/* ------------------------------------------------------------------ panel */

/** True when the last Run/Submit has something worth explaining: a crash, a failing test or a failed check. */
export function hasProblem(res) {
  if (!res || typeof res !== 'object') return false;
  if (res.error) return true;
  if (Array.isArray(res.tests) && res.tests.some((t) => !t.passed)) return true;
  return res.ok === false && res.mode === 'check';
}

/**
 * createOraclePanel({ getContext, onUse }) -> HTMLElement
 *   getContext() -> { lesson, code, lastResult }   (called when a question is sent)
 *   onUse({ kind })                                 called after each successful answer
 * The element has refresh(): call it after the last result changed, so "Explain my error" is enabled or disabled.
 */
export function createOraclePanel({ getContext, onUse } = {}) {
  const first = (getContext && getContext()) || {};
  const lessonKey = (first.lesson && first.lesson.key) || 'lesson';
  const lessonType = (first.lesson && first.lesson.type) || 'code';
  const free = !first.lesson || !!first.lesson.playground;   // Playground: free practice, the Oracle may help directly

  if (!isConfigured()) return setupCard();

  const thread = threads.get(lessonKey) || [];
  threads.set(lessonKey, thread);
  let streaming = false;
  let controller = null;
  let wasAttached = false;

  /* ---- parts ---- */
  const mood = h('span', { class: 'o-mood' });
  const setMood = (m) => { clear(mood).append(mascot({ mood: m, size: 44 })); };
  setMood('idle');
  const modelEl = h('span', { class: 'o-model', title: 'Model used by the Oracle' });
  const paintModel = () => {
    const s = getSettings();
    modelEl.textContent = s.model || '';
    modelEl.hidden = !s.model;
  };
  const clearBtn = button({ icon: 'trash', kind: 'ghost', cls: 'btn-icon btn-sm o-clear', title: 'Clear the conversation', onClick: () => clearThread() });
  clearBtn.setAttribute('aria-label', 'Clear the conversation');
  const head = h('div', { class: 'o-head' }, mood,
    h('div', { class: 'o-head-text' }, h('h2', { class: 'o-title' }, 'The Oracle')), clearBtn);

  const hintBtn = h('button', { class: 'btn btn-oracle o-quick', type: 'button', onClick: () => send('hint') },
    h('span', { class: 'o-emoji', 'aria-hidden': 'true' }, '\u{1F4A1}'), h('span', { class: 'btn-label' }, free ? 'Give me an idea' : 'Give me a hint'));
  const errorBtn = h('button', { class: 'btn btn-oracle o-quick', type: 'button', onClick: () => send('error') },
    h('span', { class: 'o-emoji', 'aria-hidden': 'true' }, '\u{1F50D}'), h('span', { class: 'btn-label' }, 'Explain my error'));
  const quick = h('div', { class: 'o-quick-row' }, hintBtn, lessonType === 'code' || lessonType === 'output' ? errorBtn : null);

  const empty = h('p', { class: 'o-empty' }, free
    ? 'Ask for an idea, an explanation of an error, or how something in Python works. In the playground the Oracle can help directly, but it explains the idea instead of dumping big programs.'
    : lessonType === 'quiz'
    ? 'Stuck on a question? Ask for a hint, or ask what a concept means. The Oracle will not give the answer away.'
    : 'Ask for a hint, or tell the Oracle what puzzles you. It nudges you along and never writes the solution for you.');
  const threadEl = h('div', { class: 'o-thread', role: 'log', 'aria-live': 'polite', 'aria-label': 'Conversation with the Oracle', tabindex: '-1' });

  const input = h('textarea', {
    class: 'o-input', rows: '1', maxlength: '1000', placeholder: lessonType === 'quiz' ? 'Ask about this question...' : 'Ask the Oracle...',
    'aria-label': 'Your message to the Oracle', enterkeyhint: 'send', autocomplete: 'off', autocapitalize: 'sentences', spellcheck: 'true',
  });
  const sendBtn = h('button', { class: 'btn btn-gold o-send', type: 'submit', 'aria-label': 'Send' }, icon('chevronRight'), h('span', { class: 'btn-label' }, 'Send'));
  const stopBtn = h('button', { class: 'btn btn-danger o-stop', type: 'button', onClick: () => stop() }, icon('stop'), h('span', { class: 'btn-label' }, 'Stop'));
  stopBtn.hidden = true;
  const form = h('form', { class: 'o-form', onSubmit: (e) => { e.preventDefault(); submitText(); } }, input, sendBtn, stopBtn);

  // Offline (PWA): the Oracle talks to openrouter.ai, so it cannot answer without internet.
  const offlineNote = h('p', { class: 'o-offline', role: 'status', hidden: navigator.onLine !== false }, icon('wifiOff'), 'The Oracle needs internet. Connect to ask a question.');
  const root = h('section', { class: 'oracle-panel', 'aria-label': 'Ask the Oracle' }, head, offlineNote, quick, threadEl, form);
  let seenAttached = false;
  const onNet = () => {
    if (root.isConnected) seenAttached = true;
    else if (seenAttached) { window.removeEventListener('online', onNet); window.removeEventListener('offline', onNet); return; }
    offlineNote.hidden = navigator.onLine !== false;
  };
  window.addEventListener('online', onNet);
  window.addEventListener('offline', onNet);

  /* ---- rendering ---- */
  function bubble(entry) {
    if (entry.role === 'user') {
      return h('div', { class: 'o-msg is-user' }, h('p', { class: 'o-user-text' }, entry.text));
    }
    const body = h('div', { class: 'prose o-prose' });
    const el = h('div', { class: `o-msg is-oracle${entry.mishap ? ' is-mishap' : ''}` },
      h('div', { class: 'o-who' }, entry.mishap ? [icon('x'), 'The Oracle stumbles'] : [h('span', { 'aria-hidden': 'true' }, '\u{1F52E}'), 'Oracle']), body);
    if (entry.mishap) {
      body.append(h('p', null, entry.text));
      const actions = h('div', { class: 'o-mishap-actions' });
      if (entry.retry) actions.append(button({ label: 'Try again', icon: 'reset', kind: 'secondary', cls: 'btn-sm', onClick: () => retry(entry) }));
      if (entry.settingsLink) actions.append(h('a', { class: 'btn btn-ghost btn-sm', href: ORACLE_SETTINGS_HREF }, h('span', { class: 'btn-label' }, 'Oracle settings')));
      if (actions.childNodes.length) body.append(actions);
    } else {
      body.innerHTML = entry.text ? safeMarkdown(entry.text) : '';
      if (!entry.text) body.append(typing());
    }
    el._body = body;
    return el;
  }
  const typing = () => h('span', { class: 'o-typing', 'aria-label': 'The Oracle is thinking' }, h('i'), h('i'), h('i'));

  function paintAll() {
    clear(threadEl);
    thread.forEach((e) => threadEl.append(bubble(e)));
    empty.hidden = thread.length > 0;
    threadEl.hidden = thread.length === 0;
    threadEl.scrollTop = threadEl.scrollHeight;
  }

  const nearBottom = () => threadEl.scrollHeight - threadEl.scrollTop - threadEl.clientHeight < 70;

  function setBusy(on) {
    streaming = on;
    root.classList.toggle('is-streaming', on);
    sendBtn.hidden = on;
    stopBtn.hidden = !on;
    hintBtn.disabled = on;
    syncExplain();
    input.disabled = false;
    setMood(on ? 'think' : 'idle');
  }

  function syncExplain() {
    const ctx = (getContext && getContext()) || {};
    const ok = hasProblem(ctx.lastResult);
    errorBtn.disabled = streaming || !ok;
    errorBtn.title = ok ? '' : 'Run or submit your code first. If it hits an error or a failing test, the Oracle can explain it.';
  }

  /* ---- actions ---- */
  function historyForModel() {
    return thread
      .filter((e) => !e.mishap && e.text && e.text.trim())
      .map((e) => ({ role: e.role === 'user' ? 'user' : 'assistant', content: e.text }));
  }

  async function send(kind, text = '') {
    if (streaming) return;
    if (!isConfigured()) { root.replaceWith(setupCard()); return; }
    const ctx = (getContext && getContext()) || {};
    const label = kind === 'hint' ? (free ? 'Give me an idea' : 'Give me a hint') : kind === 'error' ? 'Explain my error' : text;
    const history = historyForModel();
    thread.push({ role: 'user', text: label, kind });
    const entry = { role: 'oracle', text: '', kind };
    thread.push(entry);
    paintAll();
    const node = threadEl.lastElementChild;
    wasAttached = root.isConnected;
    controller = new AbortController();
    const mine = controller;
    setBusy(true);
    root.scrollIntoView({ block: 'nearest', behavior: 'smooth' });

    let timer = null;
    let dirty = false;
    const paint = () => {
      timer = null;
      if (!dirty) return;
      dirty = false;
      const stick = nearBottom();
      node._body.innerHTML = safeMarkdown(entry.text);
      if (stick) threadEl.scrollTop = threadEl.scrollHeight;
    };

    try {
      const full = await askOracle(
        { lesson: ctx.lesson, code: ctx.code, lastResult: ctx.lastResult, history, userMessage: text, kind },
        {
          signal: mine.signal,
          onToken: (_delta, soFar) => {
            entry.text = soFar;
            dirty = true;
            if (wasAttached && !root.isConnected) { mine.abort(); return; }   // the lesson was closed: stop paying for tokens
            if (!timer) timer = setTimeout(paint, 70);
          },
        });
      entry.text = full;
      clearTimeout(timer);
      dirty = true;
      paint();
      if (onUse) { try { onUse({ kind }); } catch (e) { console.warn('[Oracle] onUse failed', e); } }
    } catch (e) {
      clearTimeout(timer);
      const aborted = e instanceof OracleError && e.kind === 'abort';
      const idx = thread.indexOf(entry);
      if (entry.text.trim()) {
        if (aborted) entry.text += '\n\n*(stopped)*';
        dirty = true; paint();
      } else if (idx >= 0) {
        // Nothing arrived. When stopped on purpose, also take back the question so it can simply be asked again.
        const prev = thread[idx - 1];
        if (aborted && prev && prev.role === 'user') thread.splice(idx - 1, 2); else thread.splice(idx, 1);
      }
      if (!aborted) {
        const known = e instanceof OracleError;
        if (!known) console.warn('[Oracle] unexpected failure', e && e.name);
        thread.push({
          role: 'oracle', mishap: true, retry: { kind, text },
          settingsLink: known && ['config', 'auth', 'credits', 'model', 'rate'].includes(e.kind),
          text: known ? e.message : 'Something went wrong while consulting the Oracle. Try again in a moment.',
        });
      }
      paintAll();
    } finally {
      if (controller === mine) controller = null;
      setBusy(false);
    }
  }

  function retry(entry) {
    const i = thread.indexOf(entry);
    if (i < 0) return;
    const { kind, text } = entry.retry;
    thread.splice(i, 1);
    const u = thread.length - 1;
    if (u >= 0 && thread[u].role === 'user') thread.splice(u, 1);
    paintAll();
    send(kind, text);
  }

  function stop() { if (controller) controller.abort(); }

  function clearThread() {
    stop();
    thread.length = 0;
    paintAll();
    input.focus({ preventScroll: true });
  }

  function submitText() {
    const text = input.value.trim();
    if (!text || streaming) return;
    input.value = '';
    autosize();
    send('chat', text);
  }

  function autosize() {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight + 2, 140) + 'px';
  }
  input.addEventListener('input', autosize);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && !e.ctrlKey && !e.metaKey) { e.preventDefault(); submitText(); }
    e.stopPropagation();   // keep the lesson's Ctrl+Enter "run" shortcut and the editor key handling out of the chat box
  });

  paintModel();
  paintAll();
  setBusy(false);
  root.refresh = () => { paintModel(); syncExplain(); };
  return root;
}

/** Shown while the Oracle has no key / model, or is switched off. */
function setupCard() {
  const s = getSettings();
  const off = !s.enabled && s.apiKey;
  const el = h('section', { class: 'oracle-panel is-setup', 'aria-label': 'The Oracle' },
    mascot({ mood: 'think', size: 52 }),
    h('div', { class: 'o-setup-text' },
      h('strong', null, off ? 'The Oracle is switched off' : 'The Oracle needs an OpenRouter key'),
      h('span', null, off
        ? 'Turn it back on in your Hero profile to get hints and error explanations.'
        : 'Add your own key and pick a model in your Hero profile. The key stays on this device and is never part of your save code.')),
    h('a', { class: 'btn btn-oracle o-setup-link', href: ORACLE_SETTINGS_HREF }, icon('crystal'), h('span', { class: 'btn-label' }, off ? 'Open Oracle settings' : 'Set up the Oracle')));
  el.refresh = () => {};
  return el;
}
