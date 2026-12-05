// "Oracle" settings panel for the Hero profile: OpenRouter key, model, model picker, connection test.
// Reads and writes js/oracle.js directly (localStorage "pyquest-oracle"), so main.js needs no plumbing for it.
// The key is only ever shown in the (masked) key field; it never goes into the save code.
import { h, icon, clear, button, confirmDialog } from './components.js';
import { getSettings, setSettings, forgetKey, isConfigured, listModels, testConnection, OracleError } from '../oracle.js';

const MAX_ROWS = 120;

function fmtCtx(n) {
  if (!n) return '';
  if (n >= 1e6) return `${Math.round((n / 1e6) * 10) / 10}M ctx`;
  if (n >= 1000) return `${Math.round(n / 1000)}k ctx`;
  return `${n} ctx`;
}

/** createOracleSettings() -> <section id="oracle-settings" class="panel"> */
export function createOracleSettings() {
  const saved = getSettings();
  let models = null;       // [{ id, name, free, context_length }] once loaded
  let busy = false;

  /* ---- fields ---- */
  const keyInput = h('input', {
    class: 'o-field', id: 'oracle-key', type: 'password', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false',
    placeholder: 'sk-or-v1-...', 'aria-label': 'OpenRouter API key', 'data-lpignore': 'true', name: 'pyquest-oracle-key',
  });
  keyInput.value = saved.apiKey;
  const showBtn = h('button', { class: 'btn btn-ghost btn-sm o-show', type: 'button', 'aria-pressed': 'false', 'aria-label': 'Show the key' }, h('span', { class: 'btn-label' }, 'Show'));
  showBtn.addEventListener('click', () => {
    const on = keyInput.type === 'password';
    keyInput.type = on ? 'text' : 'password';
    showBtn.setAttribute('aria-pressed', String(on));
    showBtn.setAttribute('aria-label', on ? 'Hide the key' : 'Show the key');
    showBtn.querySelector('.btn-label').textContent = on ? 'Hide' : 'Show';
  });

  const modelInput = h('input', {
    class: 'o-field', id: 'oracle-model', type: 'text', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false',
    placeholder: 'e.g. meta-llama/llama-3.3-70b-instruct:free', 'aria-label': 'Model id', name: 'pyquest-oracle-model',
  });
  modelInput.value = saved.model;
  const loadBtn = button({ label: 'Load models', icon: 'scroll', kind: 'secondary', cls: 'btn-sm', onClick: () => loadModels() });

  const enabled = h('input', { type: 'checkbox', id: 'oracle-enabled', class: 'switch-input' });
  enabled.checked = saved.enabled;
  enabled.addEventListener('change', () => {
    try { setSettings({ enabled: enabled.checked }); setMsg(enabled.checked ? 'The Oracle is switched on.' : 'The Oracle is switched off.', 'good'); } catch (e) { setMsg('This browser would not store the setting.', 'bad'); }
  });

  /* ---- model picker ---- */
  const search = h('input', { class: 'o-field o-search', type: 'search', placeholder: 'Search models...', 'aria-label': 'Search models', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
  const freeOnly = h('input', { type: 'checkbox', id: 'oracle-free', class: 'switch-input' });
  const freeSwitch = h('label', { class: 'switch', for: 'oracle-free' }, freeOnly, h('span', { class: 'switch-track' }, h('span', { class: 'switch-knob' })));
  const list = h('ul', { class: 'o-models', role: 'listbox', 'aria-label': 'Models' });
  const count = h('p', { class: 'o-model-count', 'aria-live': 'polite' });
  const picker = h('div', { class: 'o-picker', hidden: true },
    h('div', { class: 'o-picker-tools' }, search,
      h('div', { class: 'o-free-toggle' }, h('label', { for: 'oracle-free' }, 'Free only'), freeSwitch)),
    count, list);

  function paintModels() {
    if (!models) return;
    const q = search.value.trim().toLowerCase();
    const matches = models.filter((m) => (!freeOnly.checked || m.free) && (!q || m.id.toLowerCase().includes(q) || m.name.toLowerCase().includes(q)));
    clear(list);
    const current = modelInput.value.trim();
    matches.slice(0, MAX_ROWS).forEach((m) => {
      const row = h('button', { class: `o-model-row${m.id === current ? ' is-selected' : ''}`, type: 'button', role: 'option', 'aria-selected': String(m.id === current) },
        h('span', { class: 'o-model-main' }, h('strong', null, m.name), h('code', null, m.id)),
        h('span', { class: 'o-model-meta' }, m.free ? h('span', { class: 'chip chip-free' }, 'free') : null, m.context_length ? h('span', { class: 'o-ctx' }, fmtCtx(m.context_length)) : null));
      row.addEventListener('click', () => {
        modelInput.value = m.id;
        setMsg(`Model chosen: ${m.name}. Press Save to keep it.`, 'good');
        paintModels();
      });
      list.append(h('li', null, row));
    });
    count.textContent = matches.length
      ? `${matches.length} model${matches.length === 1 ? '' : 's'}${matches.length > MAX_ROWS ? `, showing the first ${MAX_ROWS}: refine the search` : ''}`
      : 'No model matches. You can still type any model id above.';
  }
  search.addEventListener('input', paintModels);
  freeOnly.addEventListener('change', paintModels);
  modelInput.addEventListener('input', () => { if (models && !picker.hidden) paintModels(); });

  async function loadModels() {
    if (busy) return;
    setBusy(true, loadBtn);
    setMsg('Loading the model list...', '');
    try {
      models = await listModels({ force: false });
      picker.hidden = false;
      paintModels();
      setMsg(`${models.length} models loaded. Tip: ":free" models cost nothing but are rate limited.`, 'good');
      search.focus({ preventScroll: true });
    } catch (e) {
      setMsg(e instanceof OracleError ? e.message : 'The model list could not be loaded.', 'bad');
    } finally { setBusy(false); }
  }

  /* ---- actions ---- */
  const msg = h('p', { class: 'save-msg o-msg-line', 'aria-live': 'polite' });
  function setMsg(text, kind) { msg.textContent = text; msg.className = 'save-msg o-msg-line' + (kind ? ' is-' + kind : ''); }

  const saveBtn = button({ label: 'Save', icon: 'check', kind: 'gold', cls: 'btn-sm', onClick: () => save() });
  const testBtn = button({ label: 'Test', icon: 'play', kind: 'secondary', cls: 'btn-sm', onClick: () => test() });
  const forgetBtn = button({ label: 'Forget key', icon: 'trash', kind: 'ghost', cls: 'btn-sm o-forget', onClick: () => forget() });
  const buttons = [saveBtn, testBtn, forgetBtn, loadBtn];

  function setBusy(on, which) {
    busy = on;
    buttons.forEach((b) => { b.disabled = on; b.classList.remove('is-busy'); });
    if (on && which) which.classList.add('is-busy');
  }

  function save() {
    if (busy) return;
    try {
      const s = setSettings({ apiKey: keyInput.value, model: modelInput.value, enabled: enabled.checked });
      keyInput.value = s.apiKey;
      modelInput.value = s.model;
      if (isConfigured()) setMsg('Saved. The Oracle is ready: open any lesson and ask for a hint.', 'good');
      else if (!s.apiKey) setMsg('Saved. The Oracle still needs an API key.', '');
      else if (!s.model) setMsg('Saved. Now pick a model (or type its id).', '');
      else setMsg('Saved, but the Oracle is switched off.', '');
    } catch (e) { setMsg('This browser would not store the settings (private mode or storage full).', 'bad'); }
  }

  async function test() {
    if (busy) return;
    setBusy(true, testBtn);
    setMsg('Asking the Oracle...', '');
    try {
      const r = await testConnection({ apiKey: keyInput.value, model: modelInput.value });
      try { setSettings({ apiKey: keyInput.value, model: modelInput.value }); } catch { /* shown below */ }
      setMsg(`The Oracle answered${r.reply ? `: "${r.reply}"` : ''} (${r.model}). Your settings are saved.`, 'good');
    } catch (e) {
      setMsg(e instanceof OracleError ? e.message : 'The test failed. Please try again.', 'bad');
    } finally { setBusy(false); }
  }

  async function forget() {
    if (busy) return;
    const ok = await confirmDialog({
      title: 'Forget the API key?', message: 'The key is removed from this browser. You can enter it again at any time. Your OpenRouter account is not touched.',
      confirmText: 'Forget key', cancelText: 'Keep it', danger: true, mascotMood: 'oops',
    });
    if (!ok) return;
    try { forgetKey(); keyInput.value = ''; setMsg('The key was removed from this browser.', 'good'); } catch (e) { setMsg('Could not remove the key.', 'bad'); }
  }

  /* ---- layout ---- */
  const keyRow = h('div', { class: 'o-row' }, keyInput, showBtn);
  const modelRow = h('div', { class: 'o-row' }, modelInput, loadBtn);
  const panel = h('section', { class: 'panel panel-oracle', id: 'oracle-settings', 'aria-labelledby': 'oracle-settings-title' },
    h('h2', { class: 'panel-title', id: 'oracle-settings-title' }, h('span', { 'aria-hidden': 'true' }, '\u{1F52E} '), 'Oracle'),
    h('p', { class: 'panel-text' }, 'The Oracle is an AI tutor. It gives hints and explains errors in your lessons, but never hands you the solution. It runs on your own OpenRouter account.'),
    h('div', { class: 'setting' }, h('label', { for: 'oracle-enabled' }, 'Show the Oracle in lessons', h('small', null, 'Switch off to hide it, the key stays saved')),
      h('label', { class: 'switch', for: 'oracle-enabled' }, enabled, h('span', { class: 'switch-track' }, h('span', { class: 'switch-knob' })))),
    h('div', { class: 'o-field-wrap' }, h('label', { class: 'o-label', for: 'oracle-key' }, 'OpenRouter API key'), keyRow),
    h('div', { class: 'o-field-wrap' }, h('label', { class: 'o-label', for: 'oracle-model' }, 'Model'), modelRow),
    picker,
    h('div', { class: 'o-actions' }, saveBtn, testBtn, forgetBtn),
    msg,
    h('p', { class: 'o-note' }, icon('lock'), h('span', null,
      'Your key is stored only in this browser on this device. It\'s not included in your export code. Get a key at ',
      h('a', { href: 'https://openrouter.ai/keys', target: '_blank', rel: 'noopener noreferrer' }, 'openrouter.ai/keys'), '.')));
  return panel;
}

/** Scrolls the panel into view when the profile was opened with `?focus=oracle` (the link from a lesson). */
export function focusOracleSettingsIfRequested(panel) {
  if (!/[?&]focus=oracle\b/.test(location.hash)) return;
  requestAnimationFrame(() => {
    panel.scrollIntoView({ block: 'start', behavior: 'smooth' });
    panel.classList.add('is-spotlight');
    setTimeout(() => panel.classList.remove('is-spotlight'), 2400);
  });
}
