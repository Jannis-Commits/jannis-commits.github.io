// Shared UI building blocks for PyQuest: DOM helper, icons, mascot, level emblem,
// streak flame, badges, progress bars, top bar and a confirm dialog.
// Pure presentation: no progress or XP logic lives here.

import { animateXp } from './fx.js';

/** Tiny hyperscript helper. h('div', {class:'x', onclick}, 'text', childNode, [..]) */
export function h(tag, attrs, ...children) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'style' && typeof v === 'object') { for (const [sk, sv] of Object.entries(v)) { if (sk.startsWith('--')) el.style.setProperty(sk, sv); else el.style[sk] = sv; } }
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    }
  }
  appendChildren(el, children);
  return el;
}

function appendChildren(el, children) {
  for (const c of children) {
    if (c === null || c === undefined || c === false) continue;
    if (Array.isArray(c)) appendChildren(el, c);
    else el.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
}

export function clear(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
  return el;
}

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

export function prettify(id) {
  return String(id || '').replace(/^\d+-/, '').replace(/[-_]+/g, ' ').replace(/^./, (c) => c.toUpperCase());
}

/* ------------------------------------------------------------------ icons */

const I = (d, extra = '') =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;

const ICONS = {
  code: I('<path d="m8 8-5 4 5 4M16 8l5 4-5 4M14 5l-4 14"/>'),
  quiz: I('<circle cx="12" cy="12" r="9.5"/><path d="M9.2 9.3a2.9 2.9 0 0 1 5.6 1c0 1.9-2.8 2.4-2.8 4"/><path d="M12 17.6v.1"/>'),
  output: I('<path d="M2 12s3.7-7 10-7 10 7 10 7-3.7 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'),
  reading: I('<path d="M3 5.5C5.5 4 9 4 12 6c3-2 6.5-2 9-.5V19c-2.5-1.5-6-1.5-9 .5-3-2-6.5-2-9-.5Z"/><path d="M12 6v13.5"/>'),
  lock: I('<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>'),
  check: I('<path d="m4.5 12.5 5 5 10-11"/>'),
  crown: I('<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5Z"/><path d="M5.5 19h13"/>'),
  skull: I('<path d="M12 3C7 3 4 6.4 4 10.4c0 2.3 1 3.9 2.6 4.9V19a1 1 0 0 0 1 1h8.8a1 1 0 0 0 1-1v-3.7C19 14.3 20 12.7 20 10.4 20 6.4 17 3 12 3Z"/><circle cx="9" cy="11" r="1.6"/><circle cx="15" cy="11" r="1.6"/><path d="M10.5 20v-2.5M13.5 20v-2.5"/>'),
  play: I('<path d="M7 4.5v15l12-7.5Z" fill="currentColor"/>'),
  stop: I('<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>'),
  shield: I('<path d="M12 3 4.5 6v6c0 4.5 3 7.8 7.5 9 4.5-1.2 7.5-4.5 7.5-9V6Z"/><path d="m8.8 12.2 2.4 2.4 4-4.6"/>'),
  bulb: I('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z"/>'),
  scroll: I('<path d="M7 4h11a2 2 0 0 1 2 2v1H9"/><path d="M7 4a2 2 0 0 0-2 2v11a3 3 0 0 0 3 3h9a2 2 0 0 0 2-2V7"/><path d="M9 11h7M9 15h5"/>'),
  chevronRight: I('<path d="m9 5 7 7-7 7"/>'),
  chevronLeft: I('<path d="m15 5-7 7 7 7"/>'),
  chevronDown: I('<path d="m5 9 7 7 7-7"/>'),
  reset: I('<path d="M4 4v6h6"/><path d="M4.6 14.5A8 8 0 1 0 6 6.3L4 10"/>'),
  copy: I('<rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.5 8.5v-2a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>'),
  crystal: I('<circle cx="12" cy="10.5" r="7"/><path d="M8.5 9a4 4 0 0 1 3-2.4"/><path d="M6.5 19h11l-1.2-2.6h-8.6Z"/>'),
  monitor: I('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'),
  globe: I('<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c3 3 3 16.500 0 19M12 2.5c-3 3-3 16.500 0 19"/>'),
  tablet: I('<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M11 18.5h2"/>'),
  trophy: I('<path d="M7 4h10v5a5 5 0 0 1-10 0Z"/><path d="M7 6H4v1.500A3.500 3.500 0 0 0 7.500 11M17 6h3v1.500a3.500 3.500 0 0 1-3.500 3.500"/><path d="M12 14v4M8.500 20.500h7"/>'),
  user: I('<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500a7.500 7.500 0 0 1 15 0"/>'),
  map: I('<path d="m3 6.500 6-2.500 6 2.500 6-2.500v13.500l-6 2.500-6-2.500-6 2.500Z"/><path d="M9 4v13.500M15 6.500V20"/>'),
  sword: I('<path d="M14.500 4.500H20v5.500L10 20l-2-2 8-8"/><path d="m5 14 5 5M4 20l3-3"/>'),
  download: I('<path d="M12 4v11m0 0-4.500-4.500M12 15l4.500-4.500M4 19.500h16"/>'),
  upload: I('<path d="M12 16V5m0 0L7.500 9.500M12 5l4.500 4.500M4 19.500h16"/>'),
  trash: I('<path d="M4 7h16M9.500 7V4.500h5V7M6.500 7l.8 12.500h9.400L17.500 7M10 11v5M14 11v5"/>'),
  terminal: I('<rect x="3" y="4.500" width="18" height="15" rx="2.500"/><path d="m7 10 3 2.500L7 15M12.500 15H17"/>'),
  x: I('<path d="M6 6l12 12M18 6 6 18"/>'),
  star: I('<path d="m12 3 2.700 5.600 6.100.8-4.500 4.300 1.100 6.100L12 16.800 6.600 19.800l1.100-6.100L3.200 9.400l6.100-.8Z" fill="currentColor"/>'),
  flask: I('<path d="M9.500 3h5M10.500 3v6.200L4.800 18.400A2 2 0 0 0 6.500 21.500h11a2 2 0 0 0 1.700-3.100L13.500 9.200V3"/><path d="M7.600 15.500h8.800"/><path d="M12 12.300v.1M14.200 17.500v.1"/>'),
  plus: I('<path d="M12 5v14M5 12h14"/>'),
  edit: I('<path d="M4 20h4L19 9a2.800 2.800 0 0 0-4-4L4 16Z"/><path d="m13.500 6.500 4 4"/>'),
  share: I('<circle cx="6.500" cy="12" r="2.800"/><circle cx="17.500" cy="5.800" r="2.800"/><circle cx="17.500" cy="18.200" r="2.800"/><path d="m9 10.600 6-3.400M9 13.400l6 3.400"/>'),
  wifiOff: I('<path d="M3 3l18 18M8.500 16.400a5 5 0 0 1 7 0M5 12.900a9.500 9.500 0 0 1 3.200-2M12.500 9.100a9.500 9.500 0 0 1 6.500 3.800M2 9.200a14.500 14.500 0 0 1 4.500-2.700M10 5.200A14.500 14.500 0 0 1 22 9.200M12 20.200v.1"/>'),
  settings: I('<circle cx="12" cy="12" r="3"/><path d="M19.400 15a1.700 1.700 0 0 0 .3 1.800l.1.100a2 2 0 1 1-2.800 2.800l-.1-.1a1.700 1.700 0 0 0-1.800-.3 1.700 1.700 0 0 0-1 1.500V21a2 2 0 1 1-4 0v-.1a1.700 1.700 0 0 0-1.100-1.500 1.700 1.700 0 0 0-1.800.3l-.1.100a2 2 0 1 1-2.800-2.800l.1-.1a1.700 1.700 0 0 0 .3-1.800 1.700 1.700 0 0 0-1.500-1H3a2 2 0 1 1 0-4h.1a1.700 1.700 0 0 0 1.500-1.100 1.700 1.700 0 0 0-.3-1.800l-.1-.1a2 2 0 1 1 2.800-2.800l.1.100a1.700 1.700 0 0 0 1.800.3H9a1.700 1.700 0 0 0 1-1.500V3a2 2 0 1 1 4 0v.1a1.700 1.700 0 0 0 1 1.500 1.700 1.700 0 0 0 1.800-.3l.1-.1a2 2 0 1 1 2.800 2.800l-.1.100a1.700 1.700 0 0 0-.3 1.800V9a1.700 1.700 0 0 0 1.500 1H21a2 2 0 1 1 0 4h-.1a1.700 1.700 0 0 0-1.500 1Z"/>'),
};

export function icon(name, cls = '') {
  const s = document.createElement('span');
  s.className = 'icon' + (cls ? ' ' + cls : '');
  s.innerHTML = ICONS[name] || '';
  s.setAttribute('aria-hidden', 'true');
  return s;
}
export const lessonTypeIcon = (type) => ({ code: 'code', quiz: 'quiz', output: 'output', reading: 'reading' })[type] || 'code';
export const lessonTypeLabel = (type) => ({ code: 'Code', quiz: 'Quiz', output: 'Predict', reading: 'Reading' })[type] || type;

/* ----------------------------------------------------------------- mascot */

/** "Pip" the wizard serpent. mood: idle | cheer | think | oops */
export function mascot({ mood = 'idle', size = 96, cls = '' } = {}) {
  const eyes = {
    idle: `<circle cx="41" cy="51" r="7.500" fill="#fff"/><circle cx="59" cy="51" r="7.500" fill="#fff"/>
           <circle cx="42.500" cy="52" r="3.600" fill="#1a1130"/><circle cx="60.500" cy="52" r="3.600" fill="#1a1130"/>
           <circle cx="43.800" cy="50.500" r="1.200" fill="#fff"/><circle cx="61.800" cy="50.500" r="1.200" fill="#fff"/>`,
    think: `<circle cx="41" cy="51" r="7.500" fill="#fff"/><circle cx="59" cy="51" r="7.500" fill="#fff"/>
           <circle cx="43" cy="48.500" r="3.600" fill="#1a1130"/><circle cx="61" cy="48.500" r="3.600" fill="#1a1130"/>
           <circle cx="44.200" cy="47" r="1.200" fill="#fff"/><circle cx="62.200" cy="47" r="1.200" fill="#fff"/>`,
    cheer: `<path d="M34 53q7-9 14 0M52 53q7-9 14 0" stroke="#1a1130" stroke-width="3.500" fill="none" stroke-linecap="round"/>`,
    oops: `<circle cx="41" cy="51" r="7.500" fill="#fff"/><circle cx="59" cy="51" r="7.500" fill="#fff"/>
           <circle cx="41" cy="52.500" r="2.600" fill="#1a1130"/><circle cx="59" cy="52.500" r="2.600" fill="#1a1130"/>`,
  }[mood] || '';
  const mouth = {
    idle: `<path d="M41 64q9 6.500 18 0" stroke="#1a1130" stroke-width="2.600" fill="none" stroke-linecap="round"/>`,
    think: `<path d="M44 65.500h12" stroke="#1a1130" stroke-width="2.600" fill="none" stroke-linecap="round"/>`,
    cheer: `<path d="M38 62q12 16 24 0Z" fill="#1a1130"/><path d="M44 70q6-5 12 0q-6 5-12 0Z" fill="#ff5d7d"/>`,
    oops: `<path d="M42 68q8-6 16 0" stroke="#1a1130" stroke-width="2.600" fill="none" stroke-linecap="round"/>`,
  }[mood] || '';
  const extra = mood === 'think'
    ? `<g class="pip-q"><circle cx="98" cy="30" r="12" fill="#372e6b" stroke="#a183ff" stroke-width="2"/><text x="98" y="35.500" text-anchor="middle" font-family="Grenze Gotisch, serif" font-size="16" font-weight="800" fill="#f6c453">?</text></g>`
    : mood === 'cheer'
      ? `<g fill="#f6c453"><path class="pip-spark" d="M96 22l2.200 5 5 2.200-5 2.200L96 36.500l-2.200-5-5-2.200 5-2.200Z"/><path class="pip-spark s2" d="M18 40l1.500 3.400 3.400 1.500-3.400 1.500L18 49.800l-1.500-3.400-3.400-1.500 3.400-1.500Z"/></g>`
      : '';
  const tongue = mood === 'idle' || mood === 'oops'
    ? `<path d="M50 70v7m0 0-3 4m3-4 3 4" stroke="#ff5d7d" stroke-width="2.200" fill="none" stroke-linecap="round" stroke-linejoin="round" class="pip-tongue"/>` : '';
  const el = document.createElement('span');
  el.className = `mascot mood-${mood} ${cls}`.trim();
  el.style.setProperty('--size', size + 'px');
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', 'Pip, the wizard serpent');
  el.innerHTML = `<svg viewBox="0 0 120 130" width="${size}" height="${Math.round(size * 130 / 120)}">
    <defs>
      <linearGradient id="pipBody${mood}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#46e0a8"/><stop offset="1" stop-color="#1f9c74"/></linearGradient>
      <linearGradient id="pipHat${mood}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8d6cff"/><stop offset="1" stop-color="#4b33b8"/></linearGradient>
    </defs>
    <ellipse cx="58" cy="123" rx="40" ry="5.500" fill="rgba(0,0,0,.4)"/>
    <g class="pip-body">
      <path d="M34 112C12 112 12 92 36 92H82C106 92 106 72 82 72H50" stroke="#157a5a" stroke-width="22" fill="none" stroke-linecap="round" transform="translate(0 2)"/>
      <path d="M34 112C12 112 12 92 36 92H82C106 92 106 72 82 72H50" stroke="url(#pipBody${mood})" stroke-width="20" fill="none" stroke-linecap="round"/>
      <path d="M34 112C12 112 12 92 36 92H82C106 92 106 72 82 72H50" stroke="#a7f5d4" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="0 15" opacity=".85"/>
      <ellipse cx="50" cy="54" rx="27" ry="24" fill="#157a5a" transform="translate(0 2)"/>
      <ellipse cx="50" cy="54" rx="27" ry="24" fill="url(#pipBody${mood})"/>
      <ellipse cx="50" cy="66" rx="15" ry="9" fill="#bff7df" opacity=".35"/>
      <circle cx="31" cy="62" r="4" fill="#ff8fb4" opacity=".35"/><circle cx="69" cy="62" r="4" fill="#ff8fb4" opacity=".35"/>
      ${eyes}${mouth}${tongue}
    </g>
    <g class="pip-hat">
      <ellipse cx="50" cy="36" rx="34" ry="8.500" fill="#33218f"/>
      <path d="M24 35C30 22 38 12 50 3C47 14 56 20 76 35Z" fill="url(#pipHat${mood})"/>
      <path d="M26 33c14 4.500 34 4.500 49 0l1.500 3c-16 5-35 5-52 0Z" fill="#f6c453"/>
      <path d="m48 20 1.600 3.500 3.700.5-2.700 2.600.7 3.700-3.300-1.800-3.300 1.800.7-3.700-2.700-2.600 3.700-.5Z" fill="#ffe08f"/>
      <circle cx="40" cy="12" r="1.300" fill="#ffe08f"/><circle cx="60" cy="25" r="1.100" fill="#ffe08f"/>
    </g>
    ${extra}
  </svg>`;
  return el;
}

/* -------------------------------------------------------- level emblem etc */

/** Round level medallion with an XP ring. progress is 0..1. */
export function levelEmblem({ level = 1, progress = 0, size = 52 } = {}) {
  const r = 26, c = 2 * Math.PI * r;
  const el = document.createElement('span');
  el.className = 'emblem';
  el.style.setProperty('--size', size + 'px');
  el.innerHTML = `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">
    <defs><linearGradient id="embG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe08f"/><stop offset="1" stop-color="#d9962a"/></linearGradient></defs>
    <circle cx="32" cy="32" r="30" fill="#0b0918" stroke="#463b88" stroke-width="1.500"/>
    <circle cx="32" cy="32" r="${r}" fill="none" stroke="#2a2258" stroke-width="5"/>
    <circle class="emblem-arc" cx="32" cy="32" r="${r}" fill="none" stroke="url(#embG)" stroke-width="5" stroke-linecap="round"
      stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${(c * (1 - Math.max(0, Math.min(1, progress)))).toFixed(2)}" transform="rotate(-90 32 32)"/>
    <circle cx="32" cy="32" r="20" fill="#241d47"/>
    <text x="32" y="${String(level).length > 2 ? 39 : 40.500}" text-anchor="middle" font-family="Grenze Gotisch, serif" font-weight="800" font-size="${String(level).length > 2 ? 19 : 26}" fill="#ffe08f">${level}</text>
  </svg>`;
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', `Level ${level}`);
  return el;
}

export function flame({ active = true, size = 28 } = {}) {
  const el = document.createElement('span');
  el.className = 'flame' + (active ? ' is-lit' : '');
  el.style.setProperty('--size', size + 'px');
  el.innerHTML = `<svg viewBox="0 0 24 28" width="${size}" height="${Math.round(size * 28 / 24)}" aria-hidden="true">
    <defs>
      <linearGradient id="flOut" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb067"/><stop offset=".55" stop-color="#ff6a3a"/><stop offset="1" stop-color="#e03a2c"/></linearGradient>
      <linearGradient id="flIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2b0"/><stop offset="1" stop-color="#ffc247"/></linearGradient>
    </defs>
    <path class="fl-out" d="M12.500 1c.6 4.600 6.500 7.200 6.500 14a7 7 0 0 1-14 0c0-2.800 1.300-4.500 2.700-6.200.4 1.900 1.300 3 2.700 3.300C9.600 8 10.500 4 12.500 1Z" transform="translate(-.5 1.500)"/>
    <path class="fl-in" d="M12 13c.4 2.400 3.300 3.600 3.300 7.200a3.700 3.700 0 0 1-7.400 0c0-1.500.8-2.400 1.500-3.400.3 1 .8 1.600 1.600 1.800-.2-2 .2-4 1-5.600Z"/>
  </svg>`;
  return el;
}

export function platformBadge(platform, { short = false } = {}) {
  const map = {
    pc: ['🖥', 'PC only', 'pc'],
    any: ['📱', 'Anywhere', 'any'],
    mixed: ['🖥📱', 'Mixed', 'mixed'],
  };
  const [emoji, label, key] = map[platform] || map.any;
  return h('span', { class: `badge badge-platform is-${key}`, title: platform === 'pc' ? 'Needs the PyQuest PC server' : platform === 'mixed' ? 'Some lessons need the PyQuest PC server' : 'Runs on any device' },
    h('span', { class: 'badge-emoji', 'aria-hidden': 'true' }, emoji), short ? null : h('span', null, label));
}

export function modeChip(mode, info) {
  const server = mode === 'server';
  const el = h('span', { class: `mode-chip ${server ? 'is-server' : 'is-pyodide'}`, title: server ? 'Code runs on your PC with real CPython' + (info && info.python ? ` (Python ${info.python})` : '') : 'Code runs in your browser with Pyodide' },
    h('span', { class: 'mode-dot' }), h('span', { class: 'mode-emoji', 'aria-hidden': 'true' }, server ? '🖥' : '🌐'),
    h('span', { class: 'mode-label' }, server ? 'PC server' : 'In-browser Python'));
  return el;
}

export function progressBar({ value = 0, max = 1, cls = '', label = '' } = {}) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  const el = h('div', { class: `bar ${cls}`.trim(), role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(max), 'aria-valuenow': String(value), 'aria-label': label || null },
    h('div', { class: 'bar-fill', style: { width: pct + '%' } }));
  return el;
}

export function button({ label, icon: ic, kind = 'secondary', onClick, cls = '', disabled = false, title, type = 'button' } = {}) {
  const b = h('button', { class: `btn btn-${kind} ${cls}`.trim(), type, title: title || null, disabled: disabled || null, onClick },
    ic ? icon(ic) : null, label ? h('span', { class: 'btn-label' }, label) : null);
  return b;
}

/* --------------------------------------------------------------- top bar */

/**
 * Persistent header.
 * stats = { level, title, xpInLevel, xpForLevel, streak: { current, best, activeToday } }
 */
export function renderTopbar(el, { stats, mode = 'pyodide', modeInfo = null, active = 'home' } = {}) {
  el.innerHTML = '';
  const brand = h('a', { class: 'brand', href: '#/', 'aria-label': 'PyQuest home' },
    h('span', { class: 'brand-mark', html: `<svg viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="bm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c4b0ff"/><stop offset="1" stop-color="#6a4ee0"/></linearGradient></defs><path d="M20 2.500 35 11v18L20 37.500 5 29V11Z" fill="url(#bm)" stroke="#f6c453" stroke-width="2"/><path d="M25.500 13.500c-1.600-1.800-4-2.400-6.200-1.900-2.800.6-3.400 3.700-1.200 5l5.600 3c2.400 1.300 1.800 4.500-1 5.100-2.400.5-4.900-.2-6.500-2.200" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="26.500" cy="13.800" r="1.400" fill="#f6c453"/></svg>` }),
    h('span', { class: 'brand-word' }, 'PyQuest'));

  const nav = h('nav', { class: 'topnav', 'aria-label': 'Main' },
    h('a', { class: 'topnav-link', href: '#/', 'data-nav': 'home' }, icon('map'), h('span', null, 'Quests')),
    h('a', { class: 'topnav-link', href: '#/playground', 'data-nav': 'playground' }, icon('flask'), h('span', null, 'Play')),
    h('a', { class: 'topnav-link', href: '#/profile', 'data-nav': 'profile' }, icon('user'), h('span', null, 'Hero')));

  const emblemSlot = h('a', { class: 'hud-level', href: '#/profile', 'aria-label': 'Open your profile' });
  const flameSlot = h('a', { class: 'hud-streak', href: '#/profile', title: 'Daily streak' });
  const modeSlot = h('span', { class: 'hud-mode' });
  // "Offline" chip (PWA): visible while the browser reports no connection. Lessons, the playground and cached Python still work.
  const offlineChip = h('span', { class: 'offline-chip', role: 'status', title: 'You are offline. Lessons and Python you have already used still work.', hidden: navigator.onLine !== false },
    icon('wifiOff'), h('span', { class: 'offline-label' }, 'Offline'));
  const syncOnline = () => { offlineChip.hidden = navigator.onLine !== false; };
  window.addEventListener('online', syncOnline);
  window.addEventListener('offline', syncOnline);
  const hud = h('div', { class: 'hud' }, offlineChip, flameSlot, emblemSlot);

  el.append(brand, nav, hud);

  let shown = null;   // { level, prog } last painted: the ring and bar animate from it when XP changes
  function paint(s, m, mi) {
    if (!s) return;
    const prog = s.xpForLevel > 0 ? s.xpInLevel / s.xpForLevel : 1;
    const prev = shown;
    shown = { level: s.level, prog };
    clear(emblemSlot).append(
      levelEmblem({ level: s.level, progress: prog, size: 46 }),
      h('span', { class: 'hud-level-text' },
        h('span', { class: 'hud-title' }, s.title),
        h('span', { class: 'hud-xp' }, progressBar({ value: s.xpInLevel, max: s.xpForLevel, cls: 'bar-xp bar-sm', label: 'Experience to next level' }),
          h('span', { class: 'hud-xp-num' }, `${s.xpInLevel} / ${s.xpForLevel} XP`))),
      h('span', { class: 'hud-xp-compact', title: `${s.xpInLevel} of ${s.xpForLevel} XP to the next level` }, `${s.xpInLevel}/${s.xpForLevel}`));
    animateXp(emblemSlot, prev, shown);
    const streak = (s.streak && s.streak.current) || 0;
    const lit = s.streak ? (s.streak.activeToday !== false && streak > 0) : false;
    clear(flameSlot).append(flame({ active: lit, size: 26 }), h('span', { class: 'hud-streak-num' }, String(streak)));
    flameSlot.classList.toggle('is-lit', lit);
    flameSlot.setAttribute('aria-label', `${streak} day streak`);
  }
  let cur = { stats, mode, modeInfo };
  paint(stats, mode, modeInfo);

  function setActive(name) {
    nav.querySelectorAll('.topnav-link').forEach((a) => {
      const on = a.dataset.nav === name;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  setActive(active);

  return {
    update(s) { cur.stats = s; paint(cur.stats, cur.mode, cur.modeInfo); },
    setMode(m, mi) { cur.mode = m; cur.modeInfo = mi; paint(cur.stats, cur.mode, cur.modeInfo); },
    setActive,
  };
}

/* ---------------------------------------------------------- confirm dialog */

/** Promise-based confirm. Resolves true / false. */
export function confirmDialog({ title = 'Are you sure?', message = '', confirmText = 'Confirm', cancelText = 'Cancel', danger = false, mascotMood = 'think' } = {}) {
  return new Promise((resolve) => {
    const prevFocus = document.activeElement;
    const done = (v) => { overlay.remove(); document.removeEventListener('keydown', onKey, true); if (prevFocus && prevFocus.focus) prevFocus.focus(); resolve(v); };
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); done(false); } };
    const ok = button({ label: confirmText, kind: danger ? 'danger' : 'gold', onClick: () => done(true) });
    const no = button({ label: cancelText, kind: 'ghost', onClick: () => done(false) });
    const overlay = h('div', { class: 'overlay', role: 'presentation', onClick: (e) => { if (e.target === overlay) done(false); } },
      h('div', { class: 'dialog', role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': 'dlg-title' },
        h('div', { class: 'dialog-mascot' }, mascot({ mood: mascotMood, size: 64 })),
        h('div', { class: 'dialog-body' },
          h('h2', { id: 'dlg-title', class: 'dialog-title' }, title),
          message ? h('p', { class: 'dialog-msg' }, message) : null,
          h('div', { class: 'dialog-actions' }, no, ok))));
    document.body.append(overlay);
    document.addEventListener('keydown', onKey, true);
    requestAnimationFrame(() => (danger ? no : ok).focus());
  });
}
