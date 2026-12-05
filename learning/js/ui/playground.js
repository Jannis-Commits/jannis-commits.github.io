// Playground view (#/playground): a free Python editor with Run, output console, stdin box, the Oracle and up to
// 20 saved snippets. It reuses the lesson building blocks (editor, keybar, console, Oracle panel, runtime) and the
// lesson layout classes (.lesson / .pane-lesson / .work / .pane-code / .pane-output / .actionbar), so css/app.css
// styles it; css/playground.css only adds the snippet list and a few details.
//
//   const cleanup = await renderPlayground(el, { sharedCode, fontSize, onOracleUse })
//     sharedCode  base64url text from #/playground?code=...  (opened as a new snippet "Shared snippet", URL cleaned)
//   -> returns a cleanup function (flushes the autosave, stops a running program, destroys the editor)
//
// Storage and the share-link codec live in js/playground.js. Execution goes through js/runtime/index.js exactly like
// a lesson's Run: `execute({ mode: 'run', code, stdin })` (PC server: interactive input() on the console line).
import { h, icon, clear, button, mascot, confirmDialog } from './components.js';
import { createConsole } from './console.js';
import { createKeybar } from './keybar.js';
import { createOraclePanel } from './oracle.js';
import { makeEditor, TABBED_QUERY } from './lesson.js';
import { toast } from './toast.js';
import { execute, getMode, warmup } from '../runtime/index.js';
import * as pg from '../playground.js';

const AUTOSAVE_MS = 500;
const SHARED_NAME = 'Shared snippet';

/** The Oracle sees the playground as a pseudo lesson: free practice, no solution, no tests. */
const PSEUDO_LESSON = { key: 'playground', title: 'Playground', type: 'code', playground: true };

function ago(ts) {
  const s = Math.max(0, Math.round((Date.now() - ts) / 1000));
  if (s < 45) return 'just now';
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  return `${Math.round(s / 86400)} d ago`;
}

/** Modal that shows the share link (fallback when the Clipboard API is not available or refused). */
function linkDialog(url) {
  return new Promise((resolve) => {
    const prevFocus = document.activeElement;
    const done = () => { overlay.remove(); document.removeEventListener('keydown', onKey, true); if (prevFocus && prevFocus.focus) prevFocus.focus(); resolve(); };
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); done(); } };
    const box = h('textarea', { class: 'pg-link-box', readonly: true, rows: '4', spellcheck: 'false', 'aria-label': 'Share link' });
    box.value = url;
    const copyBtn = button({
      label: 'Copy', icon: 'copy', kind: 'gold',
      onClick: () => {
        box.focus(); box.select(); box.setSelectionRange(0, url.length);
        let ok = false;
        try { ok = document.execCommand('copy'); } catch { /* ignore */ }
        copyBtn.querySelector('.btn-label').textContent = ok ? 'Copied' : 'Press Ctrl+C';
      },
    });
    const overlay = h('div', { class: 'overlay', role: 'presentation', onClick: (e) => { if (e.target === overlay) done(); } },
      h('div', { class: 'dialog pg-link-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pg-link-title' },
        h('div', { class: 'dialog-mascot' }, mascot({ mood: 'cheer', size: 64 })),
        h('div', { class: 'dialog-body' },
          h('h2', { id: 'pg-link-title', class: 'dialog-title' }, 'Your share link'),
          h('p', { class: 'dialog-msg' }, 'Copy this link and send it. Whoever opens it gets your code as a new snippet.'),
          box,
          h('div', { class: 'dialog-actions' }, button({ label: 'Close', kind: 'ghost', onClick: done }), copyBtn))));
    document.body.append(overlay);
    document.addEventListener('keydown', onKey, true);
    requestAnimationFrame(() => { box.focus(); box.select(); });
  });
}

export async function renderPlayground(el, { sharedCode = null, fontSize = 15, onOracleUse } = {}) {
  clear(el);
  pg.loadPlayground();

  const mode = getMode();
  const tabbedMQ = window.matchMedia(TABBED_QUERY);
  const isTabbed = () => tabbedMQ.matches;
  const touchFontSize = window.matchMedia('(pointer: coarse)').matches ? Math.max(16, fontSize) : fontSize;

  let alive = true;
  let editor = null;
  let active = null;            // running execute() handle
  let running = false;
  let lastResult = null;
  let currentId = pg.currentSnippet().id;
  let loading = false;          // true while code is being swapped into the editor (not a user edit)
  let dirty = false;
  let saveTimer = null;
  let pendingCode = pg.currentSnippet().code;

  const root = h('div', { class: 'lesson type-code has-work playground', 'data-tab': 'code' });
  el.append(root);

  /* ---------------------------------------------------------------- left pane: snippets + Oracle */
  const countEl = h('span', { class: 'pg-count' });
  const listEl = h('ul', { class: 'pg-list', 'aria-label': 'Your snippets' });
  const newBtn = button({ label: 'New', icon: 'plus', kind: 'secondary', cls: 'btn-sm pg-new', title: 'New snippet', onClick: () => newSnippet() });
  const snippetsEl = h('section', { class: 'pg-snippets', 'aria-label': 'Snippets' },
    h('div', { class: 'pg-snippets-head' }, h('h2', null, icon('scroll'), 'Snippets'), countEl, newBtn), listEl);

  const oracle = createOraclePanel({
    getContext: () => ({ lesson: PSEUDO_LESSON, get code() { return getCode(); }, lastResult }),
    onUse: onOracleUse,
  });

  const paneLeft = h('section', { class: 'pane pane-lesson pane-snippets', 'aria-label': 'Snippets and the Oracle' },
    h('div', { class: 'pane-scroll' },
      h('div', { class: 'pane-inner' },
        h('header', { class: 'lesson-head' },
          h('div', { class: 'lesson-badges' }, h('span', { class: 'chip chip-type is-code' }, icon('flask'), 'Playground')),
          h('h1', { class: 'lesson-title' }, 'Playground'),
          h('p', { class: 'pg-intro' }, 'Free practice. Write anything, press Run. Your snippets are saved on this device, they are not part of your progress.')),
        snippetsEl, oracle)));

  /* ---------------------------------------------------------------- right pane: editor, actions, console */
  const con = createConsole({ onGotoLine: (line) => gotoLine(line) });

  const runBtn = button({ label: 'Run', icon: 'play', kind: 'primary', cls: 'act-run', title: 'Run (Ctrl+Enter)', onClick: () => run() });
  const stopBtn = button({ label: 'Stop', icon: 'stop', kind: 'danger', cls: 'act-stop', onClick: () => { if (active) active.stop(); } });
  stopBtn.hidden = true;
  const statusEl = h('span', { class: 'act-status', 'aria-live': 'polite' });
  const savedEl = h('span', { class: 'pg-saved', 'aria-live': 'polite' });
  const actionbar = h('div', { class: 'actionbar' },
    h('div', { class: 'act-main' }, runBtn, stopBtn),
    h('div', { class: 'act-side' }, statusEl, savedEl));

  const keybar = createKeybar({ getEditor: () => editor });
  const keyToggle = h('button', { class: 'btn btn-ghost btn-icon key-toggle', type: 'button', title: 'Show or hide code keys', 'aria-pressed': 'false', 'aria-label': 'Toggle code keys' },
    h('span', { class: 'key-toggle-glyph', 'aria-hidden': 'true' }, '{ }'));
  keyToggle.addEventListener('click', () => {
    const on = root.classList.toggle('force-keys');
    keyToggle.setAttribute('aria-pressed', String(on));
  });
  const nameEl = h('span', { class: 'pg-file-name' });
  const shareBtn = button({ label: 'Share', icon: 'share', kind: 'ghost', cls: 'btn-sm pg-share', title: 'Copy a link that opens this code', onClick: () => share() });
  const toolbar = h('div', { class: 'work-toolbar' },
    h('span', { class: 'file-chip pg-file' }, icon('code'), nameEl),
    h('span', { class: 'grow' }), shareBtn, keyToggle);
  const editorHost = h('div', { class: 'editor-host', 'aria-busy': 'true' }, h('div', { class: 'editor-skel' }, 'Opening the spellbook...'));
  const stdinBox = h('textarea', { class: 'stdin-box', rows: '2', spellcheck: 'false', 'aria-label': 'Program input, one line per input() call', placeholder: 'One line per input() call' });
  const stdinEl = h('details', { class: 'stdin' },
    h('summary', null, icon('chevronRight', 'stdin-caret'), 'Program input (stdin)'), stdinBox);
  const paneCode = h('section', { class: 'pane pane-code', 'aria-label': 'Code' }, toolbar, keybar, editorHost, stdinEl);
  const paneOut = h('section', { class: 'pane pane-output', 'aria-label': 'Output' }, con.el);
  const work = h('div', { class: 'work' }, paneCode, actionbar, paneOut);

  /* ---------------------------------------------------------------- tabs (iPad portrait / narrow) */
  const tabDefs = [['code', 'Code', 'code'], ['output', 'Output', 'terminal'], ['lesson', 'Snippets', 'scroll']];
  const tabs = h('div', { class: 'lesson-tabs', role: 'tablist', 'aria-label': 'Playground sections' },
    tabDefs.map(([key, label, ic]) => {
      const b = h('button', { class: 'tab', role: 'tab', type: 'button', 'data-tab': key, 'aria-selected': key === 'code' ? 'true' : 'false', title: key === 'lesson' ? 'Snippets and the Oracle' : null }, icon(ic), h('span', null, label));
      b.addEventListener('click', () => showTab(key));
      return b;
    }));
  root.append(tabs, paneLeft, work);

  function showTab(name) {
    root.dataset.tab = name;
    tabs.querySelectorAll('.tab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
  }

  /* ---------------------------------------------------------------- snippets */
  const getCode = () => (editor ? editor.getValue() : pendingCode);

  function setSaved(state) {
    savedEl.className = 'pg-saved' + (state === 'saving' ? ' is-saving' : '');
    clear(savedEl);
    if (state === 'saving') savedEl.append('Saving...');
    else savedEl.append(icon('check'), 'Saved');
  }

  function flush() {
    clearTimeout(saveTimer);
    saveTimer = null;
    if (!dirty) return;
    dirty = false;
    pg.updateSnippet(currentId, { code: getCode(), stdin: stdinBox.value });
    setSaved('saved');
    paintList();
  }
  function scheduleSave() {
    if (loading) return;
    dirty = true;
    setSaved('saving');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flush, AUTOSAVE_MS);
  }

  function paintHead() {
    const snip = pg.getSnippet(currentId);
    nameEl.textContent = snip ? snip.name : '';
    const n = pg.listSnippets().length;
    countEl.textContent = `${n} / ${pg.MAX_SNIPPETS}`;
  }

  let renamingId = null;

  function paintList() {
    paintHead();
    clear(listEl);
    for (const s of pg.listSnippets()) {
      const cur = s.id === currentId;
      const li = h('li', { class: 'pg-item' + (cur ? ' is-current' : ''), 'data-id': s.id });
      if (renamingId === s.id) {
        const input = h('input', { class: 'pg-rename', type: 'text', maxlength: String(pg.MAX_NAME), 'aria-label': 'Snippet name', autocomplete: 'off', spellcheck: 'false' });
        input.value = s.name;
        let finished = false;
        const finish = (commit) => {
          if (finished) return;
          finished = true;
          renamingId = null;
          if (commit) pg.renameSnippet(s.id, input.value);
          paintList();
        };
        input.addEventListener('keydown', (e) => {
          e.stopPropagation();
          if (e.key === 'Enter') { e.preventDefault(); finish(true); }
          else if (e.key === 'Escape') { e.preventDefault(); finish(false); }
        });
        input.addEventListener('blur', () => finish(true));
        li.append(h('div', { class: 'pg-pick is-renaming' }, input));
        queueMicrotask(() => { input.focus(); input.select(); });
      } else {
        li.append(h('button', { class: 'pg-pick', type: 'button', 'aria-current': cur ? 'true' : null, onClick: () => switchTo(s.id) },
          h('span', { class: 'pg-item-name' }, s.name),
          h('span', { class: 'pg-item-meta' }, ago(s.updatedAt))));
        if (cur) {
          const act = (ic, label, fn, cls = '') => {
            const b = h('button', { class: `btn btn-ghost btn-icon btn-sm pg-act ${cls}`.trim(), type: 'button', title: label, 'aria-label': `${label}: ${s.name}`, onClick: fn }, icon(ic));
            return b;
          };
          li.append(h('div', { class: 'pg-item-actions' },
            act('edit', 'Rename', () => { renamingId = s.id; paintList(); }, 'pg-act-rename'),
            act('copy', 'Duplicate', () => duplicate(), 'pg-act-dup'),
            act('trash', 'Delete', () => remove(), 'pg-act-del')));
        }
      }
      listEl.append(li);
    }
    const curLi = listEl.querySelector('.is-current');   // keep the open snippet visible in a long list
    if (curLi) {
      const top = curLi.offsetTop - listEl.offsetTop;
      if (top < listEl.scrollTop) listEl.scrollTop = top;
      else if (top + curLi.offsetHeight > listEl.scrollTop + listEl.clientHeight) listEl.scrollTop = top + curLi.offsetHeight - listEl.clientHeight;
    }
  }

  function loadSnippetIntoEditor() {
    const snip = pg.currentSnippet();
    currentId = snip.id;
    loading = true;
    pendingCode = snip.code;
    if (editor) editor.setValue(snip.code);
    stdinBox.value = snip.stdin || '';
    stdinEl.open = !!(snip.stdin && snip.stdin.trim());
    loading = false;
    dirty = false;
    clearTimeout(saveTimer);
    con.clear();
    lastResult = null;
    if (oracle.refresh) oracle.refresh();
    if (editor) editor.setErrorLine(null);
    setSaved('saved');
    paintList();
  }

  function switchTo(id) {
    if (id === currentId) { if (isTabbed()) showTab('code'); return; }
    flush();
    if (active) active.stop();
    pg.setCurrent(id);
    loadSnippetIntoEditor();
    if (isTabbed()) showTab('code');
  }

  function fullToast() {
    toast(`The playground holds up to ${pg.MAX_SNIPPETS} snippets. Delete one to make room.`, { kind: 'info', icon: 'lock' });
  }

  function newSnippet() {
    flush();
    if (pg.isFull()) { fullToast(); return; }
    if (active) active.stop();
    pg.createSnippet({ name: 'Untitled', code: '', stdin: '' });
    loadSnippetIntoEditor();
    if (isTabbed()) showTab('code');
    if (editor) editor.focus();
  }

  function duplicate() {
    flush();
    if (pg.isFull()) { fullToast(); return; }
    if (active) active.stop();
    pg.duplicateSnippet(currentId);
    loadSnippetIntoEditor();
    toast('Snippet duplicated.', { kind: 'success' });
  }

  async function remove() {
    const snip = pg.getSnippet(currentId);
    if (!snip) return;
    const ok = await confirmDialog({
      title: 'Delete this snippet?', message: `"${snip.name}" will be gone for good.`, confirmText: 'Delete', cancelText: 'Keep it', danger: true, mascotMood: 'oops',
    });
    if (!ok || !alive) return;
    if (active) active.stop();
    clearTimeout(saveTimer); dirty = false;
    pg.deleteSnippet(snip.id);
    loadSnippetIntoEditor();
  }

  /* ---------------------------------------------------------------- share */
  async function share() {
    const code = getCode();
    if (!code.trim()) { toast('Write some code first, then share it.', { kind: 'info' }); return; }
    const url = pg.shareUrl(code);
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('no clipboard');
      await navigator.clipboard.writeText(url);
      toast('Link copied. Anyone who opens it gets your code.', { kind: 'success', icon: 'share' });
    } catch {
      await linkDialog(url);
    }
  }

  async function openShared(b64) {
    const code = pg.decodeShare(b64);
    const clean = () => { try { history.replaceState(null, '', location.pathname + location.search + '#/playground'); } catch { /* ignore */ } };
    if (code === null) { clean(); toast('That share link could not be read.', { kind: 'error' }); return; }
    flush();
    if (pg.isFull()) {
      const old = pg.oldestSnippet();
      const ok = await confirmDialog({
        title: 'The playground is full',
        message: `It holds up to ${pg.MAX_SNIPPETS} snippets. Replace the oldest one ("${old.name}") with the shared code?`,
        confirmText: 'Replace it', cancelText: 'Not now', danger: true,
      });
      if (!ok || !alive) return;   // the link stays in the address bar so it can be opened again later
      pg.deleteSnippet(old.id);
    }
    clean();
    pg.createSnippet({ name: SHARED_NAME, code, stdin: '' });
    loadSnippetIntoEditor();
    toast('Shared code opened as a new snippet.', { kind: 'success', icon: 'share' });
  }

  /* ---------------------------------------------------------------- running */
  function setRunning(on) {
    running = !!on;
    runBtn.disabled = running;
    runBtn.hidden = running;
    stopBtn.hidden = !running;
    root.classList.toggle('is-running', running);
    con.setRunning(running);
  }

  function gotoLine(line) {
    if (!editor) return;
    showTab('code');
    editor.revealLine(line);
  }

  async function run() {
    if (running) return;
    flush();
    const code = getCode();
    const stdin = stdinBox.value;
    con.clear();
    if (editor) editor.setErrorLine(null);
    lastResult = null;
    if (oracle.refresh) oracle.refresh();
    setRunning(true);
    statusEl.textContent = mode === 'server' ? 'Running on your PC...' : '';
    if (isTabbed()) showTab('output');
    const request = { mode: 'run', code, stdin };
    if (mode === 'server') request.interactive = true;   // PC server: input() can ask live on the console line
    const handle = execute(request, {
      onOutput: (stream, text) => con.appendOutput(stream, text),
      onStatus: (text) => { statusEl.textContent = text || ''; con.setStatus(text || ''); },
    });
    active = handle;
    if (handle.interactive) con.setInteractive(true, (text) => handle.sendInput(text));
    const res = await handle.result;
    if (!alive || active !== handle) return;
    active = null;
    setRunning(false);
    statusEl.textContent = '';
    con.setStatus('');
    if (res.error && res.error.type === 'Stopped') { con.appendOutput('stderr', 'Stopped.\n'); return; }
    lastResult = { ...res, mode: 'run' };
    if (oracle.refresh) oracle.refresh();
    con.showResult(res, { mode: 'run', code });
    if (editor && res.error && Number.isInteger(res.error.line) && res.error.line > 0) editor.setErrorLine(res.error.line);
    if (isTabbed()) showTab('output');
  }

  root.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); }
  });

  /* ---------------------------------------------------------------- lifecycle */
  stdinBox.addEventListener('input', scheduleSave);
  const onHide = () => { if (document.visibilityState === 'hidden') flush(); };
  const onPageHide = () => flush();
  document.addEventListener('visibilitychange', onHide);
  window.addEventListener('pagehide', onPageHide);

  stdinBox.value = pg.currentSnippet().stdin || '';
  stdinEl.open = !!(stdinBox.value && stdinBox.value.trim());
  setSaved('saved');
  paintList();

  const ready = makeEditor(editorHost, {
    doc: pendingCode, fontSize: touchFontSize,
    onChange: (v) => { pendingCode = v; scheduleSave(); },
  }).then((ed) => {
    editorHost.querySelectorAll('.editor-skel').forEach((n) => n.remove());
    editorHost.removeAttribute('aria-busy');
    if (!alive) { try { ed.destroy(); } catch { /* ignore */ } return ed; }
    editor = ed;
    return ed;
  });

  if (mode === 'pyodide') warmup().catch(() => {});   // start loading Pyodide while the learner types
  await ready;

  if (sharedCode) await openShared(sharedCode);
  window.__pqPlayground = { run, getCode, setCode: (code) => { if (editor) editor.setValue(code); }, switchTo, flush };   // dev/test hook

  return () => {
    alive = false;
    flush();
    if (active) active.stop();
    document.removeEventListener('visibilitychange', onHide);
    window.removeEventListener('pagehide', onPageHide);
    try { if (editor) editor.destroy(); } catch { /* ignore */ }
    delete window.__pqPlayground;
    clear(el);
  };
}
