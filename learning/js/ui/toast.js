// Toasts and celebration overlays (level-up, achievement unlocked).
import { h, icon, mascot, button, levelEmblem } from './components.js';
import { playSound } from '../sound.js';
import { flyXp, prefersReducedMotion } from './fx.js';

let host = null;
function getHost() {
  if (host && host.isConnected) return host;
  host = document.getElementById('toasts') || h('div', { id: 'toasts' });
  host.classList.add('toasts');
  host.setAttribute('aria-live', 'polite');
  host.setAttribute('role', 'status');
  if (!host.isConnected) document.body.append(host);
  return host;
}

/**
 * Small transient message.
 * kind: info | success | error | xp | streak
 */
export function toast(message, { kind = 'info', icon: iconName, duration = 3200 } = {}) {
  const defaults = { info: 'scroll', success: 'check', error: 'x', xp: 'star', streak: null };
  const ic = iconName === undefined ? defaults[kind] : iconName;
  const el = h('div', { class: `toast toast-${kind}` },
    ic ? h('span', { class: 'toast-icon' }, icon(ic)) : null,
    h('span', { class: 'toast-msg' }, message));
  const root = getHost();
  root.append(el);
  requestAnimationFrame(() => el.classList.add('is-in'));
  const close = () => {
    el.classList.remove('is-in');
    el.classList.add('is-out');
    setTimeout(() => el.remove(), 320);
  };
  const t = setTimeout(close, duration);
  el.addEventListener('click', () => { clearTimeout(t); close(); });
  close.el = el;
  return close;
}

/** "+N XP" toast: a tick, and a "+N" that flies from the toast to the level ring in the top bar. */
export function xpToast(amount) {
  const close = toast(`+${amount} XP`, { kind: 'xp', duration: 2400 });
  playSound('xp');
  requestAnimationFrame(() => requestAnimationFrame(() => flyXp(amount, close.el)));   // after the toast has slid into place
  return close;
}

/* ---------------------------------------------------------- celebrations */

const queue = [];
let showing = false;

let lastEnd = 0;   // when the last celebration closed
function enqueue(build) {
  return new Promise((resolve) => {
    // The first celebration after a pass waits a moment so the answer burst and the XP fly-up can be seen first.
    const lead = !showing && !prefersReducedMotion() && Date.now() - lastEnd > 1500 ? 750 : 0;
    setTimeout(() => { queue.push({ build, resolve }); pump(); }, lead);
  });
}

function pump() {
  if (showing || !queue.length) return;
  showing = true;
  const { build, resolve } = queue.shift();
  const prevFocus = document.activeElement;
  const finish = () => {
    overlay.classList.add('is-out');
    document.removeEventListener('keydown', onKey, true);
    setTimeout(() => {
      overlay.remove();
      showing = false;
      lastEnd = Date.now();
      if (prevFocus && prevFocus.focus) { try { prevFocus.focus(); } catch (e) { /* ignore */ } }
      resolve();
      pump();
    }, 260);
  };
  const { content, focusEl } = build(finish);
  const overlay = h('div', { class: 'overlay overlay-celebrate', role: 'presentation' }, confetti(), content);
  const onKey = (e) => { if (e.key === 'Escape' || e.key === 'Enter') { e.stopPropagation(); finish(); } };
  document.addEventListener('keydown', onKey, true);
  document.body.append(overlay);
  requestAnimationFrame(() => { overlay.classList.add('is-in'); if (focusEl) focusEl.focus(); });
}

function confetti() {
  const colors = ['#f6c453', '#a183ff', '#3fdc9a', '#ff7a45', '#5ccfff', '#ff5d7d'];
  const wrap = h('div', { class: 'confetti', 'aria-hidden': 'true' });
  for (let i = 0; i < 46; i++) {
    const p = h('i', {
      style: {
        left: Math.round(Math.random() * 100) + '%',
        background: colors[i % colors.length],
        animationDelay: (Math.random() * 0.9).toFixed(2) + 's',
        animationDuration: (2.2 + Math.random() * 1.8).toFixed(2) + 's',
        transform: `rotate(${Math.round(Math.random() * 360)}deg)`,
        width: (6 + Math.round(Math.random() * 6)) + 'px',
        height: (10 + Math.round(Math.random() * 8)) + 'px',
      },
    });
    wrap.append(p);
  }
  return wrap;
}

/** Full-screen level-up moment. Resolves when dismissed. */
export function celebrateLevelUp({ level, title, previousTitle } = {}) {
  return enqueue((finish) => {
    playSound('levelUp');
    const btn = button({ label: 'Onward', kind: 'gold', cls: 'btn-lg', onClick: finish });
    const content = h('div', { class: 'celebrate celebrate-level', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': `Level up! You reached level ${level}` },
      h('div', { class: 'celebrate-rays', 'aria-hidden': 'true' }),
      h('div', { class: 'celebrate-mascot' }, mascot({ mood: 'cheer', size: 120 })),
      h('p', { class: 'celebrate-kicker' }, 'Level up'),
      h('div', { class: 'celebrate-emblem' }, levelEmblem({ level, progress: 1, size: 132 })),
      h('h2', { class: 'celebrate-title' }, title || `Level ${level}`),
      previousTitle && previousTitle !== title ? h('p', { class: 'celebrate-sub' }, `You are no longer a ${previousTitle}.`) : h('p', { class: 'celebrate-sub' }, `You reached level ${level}.`),
      btn);
    return { content, focusEl: btn };
  });
}

/** Achievement unlocked card. achievement = { title, description, icon? } */
export function celebrateAchievement(achievement = {}) {
  return enqueue((finish) => {
    playSound('achievement');
    const btn = button({ label: 'Nice', kind: 'gold', onClick: finish });
    const rarity = ['common', 'rare', 'epic', 'legendary'].includes(achievement.rarity) ? achievement.rarity : 'common';
    const content = h('div', { class: `celebrate celebrate-ach rarity-${rarity}`, role: 'alertdialog', 'aria-modal': 'true', 'aria-label': `Achievement unlocked: ${achievement.title}` },
      h('p', { class: 'celebrate-kicker' }, 'Achievement unlocked'),
      h('div', { class: 'ach-medal' }, achievement.icon && achievement.icon.length <= 4 ? h('span', { class: 'ach-emoji' }, achievement.icon) : icon('trophy')),
      h('span', { class: `rarity-tag is-${rarity}` }, rarity),
      h('h2', { class: 'celebrate-title' }, achievement.title || 'Achievement'),
      achievement.description ? h('p', { class: 'celebrate-sub' }, achievement.description) : null,
      btn);
    return { content, focusEl: btn };
  });
}
