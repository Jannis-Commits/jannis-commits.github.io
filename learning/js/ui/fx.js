// Small animations (Web Animations API). Everything here is skipped under prefers-reduced-motion (checked at call time)
// and only animates transforms and opacity (plus the tiny SVG ring offset and a clip), so it stays smooth on an iPad.
// Styles for the elements created here live in css/fx.css.
//
//   prefersReducedMotion()                 -> boolean
//   burst(anchorEl, { count? })            -> particle + glow burst around an element (correct answer)
//   flyXp(amount, fromEl)                  -> "+N" travels from an element to the top-bar level ring, which then pulses
//   animateXp(slotEl, prev, next)          -> fills the top-bar ring / bar from prev to next ({ level, prog 0..1 }); delayed to match flyXp
//   mapEntrance(mapEl, courseId)           -> quest map: pop newly unlocked nodes, draw the walked trail in the first time it shows
const RING_R = 26;
const RING_C = 2 * Math.PI * RING_R;
export const XP_FLY_MS = 820;

export function prefersReducedMotion() {
  try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch { return false; }
}

const clamp01 = (n) => Math.max(0, Math.min(1, n));
const COLORS = ['#f6c453', '#ffe08f', '#3fdc9a', '#a183ff', '#5ccfff', '#ff9d5c'];

function centerOf(el) {
  const r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null;
  if (r && (r.width || r.height)) return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
  return { x: window.innerWidth / 2, y: window.innerHeight * 0.4, w: 0, h: 0 };
}

function el(tag, cls, parent) {
  const n = document.createElement(tag);
  n.className = cls;
  if (parent) parent.append(n);
  return n;
}

/** A small burst of sparks and a glow ring around `anchor` (the Submit button or the result). */
export function burst(anchor, { count = 16 } = {}) {
  if (prefersReducedMotion() || typeof document === 'undefined') return;
  const { x, y, w } = centerOf(anchor);
  const host = el('div', 'fx-burst', document.body);
  host.setAttribute('aria-hidden', 'true');
  host.style.left = x + 'px';
  host.style.top = y + 'px';
  const reach = Math.max(54, Math.min(110, (w || 120) * 0.7));
  const ring = el('i', 'fx-burst-ring', host);
  ring.animate([{ transform: 'translate(-50%, -50%) scale(0.35)', opacity: 0.85 }, { transform: 'translate(-50%, -50%) scale(2.6)', opacity: 0 }], { duration: 560, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'forwards' });
  const anims = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
    const d = reach * (0.55 + Math.random() * 0.6);
    const s = 5 + Math.round(Math.random() * 4);
    const p = el('i', 'fx-spark', host);
    p.style.width = p.style.height = s + 'px';
    p.style.background = COLORS[i % COLORS.length];
    anims.push(p.animate([
      { transform: 'translate(-50%, -50%) scale(0.4)', opacity: 1 },
      { transform: `translate(calc(-50% + ${(Math.cos(a) * d).toFixed(1)}px), calc(-50% + ${(Math.sin(a) * d).toFixed(1)}px)) scale(1)`, opacity: 1, offset: 0.55 },
      { transform: `translate(calc(-50% + ${(Math.cos(a) * d * 1.15).toFixed(1)}px), calc(-50% + ${(Math.sin(a) * d * 1.15 + 14).toFixed(1)}px)) scale(0.2)`, opacity: 0 },
    ], { duration: 620 + Math.random() * 260, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }).finished);
  }
  Promise.allSettled(anims).then(() => host.remove());
  setTimeout(() => host.remove(), 1500);   // safety net (a hidden tab pauses animations)
}

/** "+N" rises from `from` and flies to the level ring in the top bar; the ring pulses when it lands. */
export function flyXp(amount, from) {
  if (prefersReducedMotion() || typeof document === 'undefined') return;
  const target = document.querySelector('.hud-level .emblem') || document.querySelector('.hud-level');
  if (!target) return;
  const a = centerOf(from);
  const b = centerOf(target);
  const node = el('span', 'fx-xp-fly', document.body);
  node.textContent = `+${amount}`;
  node.setAttribute('aria-hidden', 'true');
  const at = (px, py, s) => `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) translate(-50%, -50%) scale(${s})`;
  const rise = a.y - 42;
  const anim = node.animate([
    { transform: at(a.x, a.y, 0.8), opacity: 0 },
    { transform: at(a.x, rise, 1.15), opacity: 1, offset: 0.28 },
    { transform: at(a.x + (b.x - a.x) * 0.35, rise + (b.y - rise) * 0.2, 1), opacity: 1, offset: 0.55 },
    { transform: at(b.x, b.y, 0.45), opacity: 0.2 },
  ], { duration: XP_FLY_MS, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'forwards' });
  const done = () => {
    node.remove();
    if (target.isConnected) target.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' });
  };
  anim.finished.then(done, () => node.remove());
  setTimeout(() => node.remove(), 2000);
}

/**
 * The top bar was repainted: animate its ring and XP bar from the previous value, timed to land when flyXp arrives.
 * prev / next = { level, prog } with prog in 0..1. Nothing happens when the value went down or did not change.
 */
export function animateXp(slot, prev, next, { delay = XP_FLY_MS - 120 } = {}) {
  if (prefersReducedMotion() || !slot || !prev || !next) return;
  const levelUp = next.level > prev.level;
  if (!levelUp && !(next.level === prev.level && next.prog > prev.prog)) return;
  const off = (p) => RING_C * (1 - clamp01(p));
  const timing = { duration: levelUp ? 1100 : 700, delay, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'backwards' };
  const arc = slot.querySelector('.emblem-arc');
  if (arc) {
    const frames = levelUp
      ? [{ strokeDashoffset: off(prev.prog) }, { strokeDashoffset: off(1), offset: 0.5 }, { strokeDashoffset: off(0), offset: 0.5 }, { strokeDashoffset: off(next.prog) }]
      : [{ strokeDashoffset: off(prev.prog) }, { strokeDashoffset: off(next.prog) }];
    arc.animate(frames, timing);
  }
  const fill = slot.querySelector('.bar-fill');
  if (fill) {
    fill.style.transformOrigin = 'left center';
    const from = levelUp || next.prog <= 0 ? 0 : clamp01(prev.prog / next.prog);
    fill.animate([{ transform: `scaleX(${from})` }, { transform: 'scaleX(1)' }], timing);
  }
}

/* ------------------------------------------------------------ quest map */

const SEEN_KEY = 'pyquest-fx';
function readSeen() {
  try { const v = JSON.parse(localStorage.getItem(SEEN_KEY) || '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; }
}
function writeSeen(v) { try { localStorage.setItem(SEEN_KEY, JSON.stringify(v)); } catch { /* storage full or blocked: the animations just replay */ } }

/**
 * Call after the map is in the DOM. Nodes carry data-key; walked trails carry data-reach (index of the last reached stop).
 * First visit of a course: the trails draw in and the current stop pops. Later: only stops that were locked last time pop,
 * and a trail that now reaches further draws in again. What was shown is remembered in localStorage "pyquest-fx" (not in the save).
 */
export function mapEntrance(root, courseId) {
  if (!root || !courseId) return;
  const store = readSeen();
  store.map = store.map || {};
  const rec = store.map[courseId] || null;
  const nodes = [...root.querySelectorAll('.node[data-key]')].filter((n) => !n.classList.contains('is-locked'));
  const known = new Set(rec ? rec.nodes : []);
  const popping = rec ? nodes.filter((n) => !known.has(n.dataset.key)) : nodes.filter((n) => n.classList.contains('is-current'));
  const trails = [...root.querySelectorAll('.trail-walked[data-ch]')];
  const drawing = trails.filter((t) => !rec || Number(t.dataset.reach) > Number((rec.reach || {})[t.dataset.ch] || 0));

  if (!prefersReducedMotion()) {
    popping.slice(0, 8).forEach((n, i) => {
      const disc = n.querySelector('.node-disc');
      if (disc) disc.animate([{ transform: 'scale(0.2)', opacity: 0 }, { transform: 'scale(1.22)', opacity: 1, offset: 0.6 }, { transform: 'scale(1)', opacity: 1 }], { duration: 520, delay: 250 + i * 90, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'backwards' });
      const label = n.querySelector('.node-label');
      if (label) label.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 450 + i * 90, fill: 'backwards' });
    });
    drawing.forEach((t, i) => {
      // reveal top to bottom: a clip that opens downwards
      t.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 900, delay: 150 + i * 120, easing: 'ease-in-out', fill: 'backwards' });
    });
  }
  store.map[courseId] = { nodes: [...new Set([...known, ...nodes.map((n) => n.dataset.key)])], reach: Object.fromEntries(trails.map((t) => [t.dataset.ch, Number(t.dataset.reach) || 0])) };
  writeSeen(store);
}
