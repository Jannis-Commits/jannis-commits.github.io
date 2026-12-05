// Practice mode UI: entry card (home + profile), session intro, progress dots, summary screen.
// Presentation only: main.js owns the session and the rewards (see js/practice.js and js/gamify.js).
import { h, icon, clear, mascot, button, flame } from './components.js';

const SWORDS = '⚔️';

/** One dot per item: pending, earned (green), missed (red), plus a ring on the current item. */
export function practiceDots(items = [], current = -1) {
  return h('ol', { class: 'practice-dots', 'aria-label': 'Practice progress' },
    items.map((it, i) => {
      const status = typeof it === 'string' ? it : it.status;
      const label = `Item ${i + 1}: ${status === 'earned' ? 'correct' : status === 'missed' ? 'not earned' : i === current ? 'current' : 'to do'}`;
      return h('li', { class: `pdot is-${status}${i === current ? ' is-current' : ''}`, title: label, 'aria-label': label });
    }));
}

/**
 * practiceCard({ ready, sessionsLeft, poolSize, minLessons, compact }) -> element
 * A link card for the home page and the profile. When not ready it is a disabled card that explains why.
 */
export function practiceCard({ ready = false, sessionsLeft = 3, poolSize = 0, minLessons = 3, cls = '' } = {}) {
  const sub = !ready
    ? `Finish ${minLessons} coding, predict or quiz lessons to unlock it (${Math.min(poolSize, minLessons)} of ${minLessons} so far).`
    : sessionsLeft > 0
      ? `${sessionsLeft} session${sessionsLeft === 1 ? '' : 's'} left today for XP`
      : 'No XP sessions left today. Practice is still open.';
  const body = [
    h('span', { class: 'practice-card-icon', 'aria-hidden': 'true' }, SWORDS),
    h('span', { class: 'practice-card-text' },
      h('span', { class: 'practice-card-title' }, 'Daily practice'),
      h('span', { class: 'practice-card-sub' }, sub)),
    ready ? h('span', { class: 'practice-card-go' }, icon('play')) : h('span', { class: 'practice-card-go' }, icon('lock')),
  ];
  if (!ready) return h('div', { class: `practice-card is-locked ${cls}`.trim(), role: 'note' }, body);
  return h('a', { class: `practice-card ${cls}`.trim(), href: '#/practice', 'aria-label': `Daily practice. ${sub}` }, body);
}

/**
 * renderPracticeIntro(el, { ready, poolSize, minLessons, size, sessionsLeft, session, onStart(), onResume(), onHome() })
 * session: the in-progress session (phase "playing") or null.
 */
export function renderPracticeIntro(el, { ready, poolSize = 0, minLessons = 3, size = 5, sessionsLeft = 3, session = null, onStart, onResume, onHome } = {}) {
  clear(el);
  el.classList.add('practice-view');
  const actions = h('div', { class: 'practice-actions' });
  const items = Math.min(size, poolSize);

  if (!ready) {
    actions.append(button({ label: 'Back to the quests', icon: 'chevronLeft', kind: 'gold', onClick: onHome }));
    el.append(h('section', { class: 'practice-hero is-locked' },
      mascot({ mood: 'think', size: 110 }),
      h('div', { class: 'practice-hero-main' },
        h('h1', null, SWORDS + ' Daily practice'),
        h('p', { class: 'practice-lead' }, `Practice unlocks once you have finished at least ${minLessons} coding, predict or quiz lessons that run on this device.`),
        h('p', { class: 'practice-note' }, `You have ${poolSize} so far. Keep questing, then come back to sharpen your blade.`),
        actions)));
    return;
  }

  if (session && session.phase === 'playing') {
    const done = session.items.filter((i) => i.status !== 'pending').length;
    actions.append(
      button({ label: `Resume (${done}/${session.items.length} done)`, icon: 'play', kind: 'gold', cls: 'btn-lg', onClick: onResume }),
      button({ label: 'Start a new session', icon: 'reset', kind: 'ghost', onClick: onStart }));
  } else {
    actions.append(button({ label: `Start practice (${items} ${items === 1 ? 'item' : 'items'})`, icon: 'play', kind: 'gold', cls: 'btn-lg', onClick: onStart }));
  }
  const xpLine = sessionsLeft > 0
    ? `${sessionsLeft} session${sessionsLeft === 1 ? '' : 's'} left today for XP.`
    : 'You have used today\'s XP sessions. You can still practice, it just earns no XP.';
  el.append(h('section', { class: 'practice-hero' },
    mascot({ mood: 'cheer', size: 110 }),
    h('div', { class: 'practice-hero-main' },
      h('h1', null, SWORDS + ' Daily practice'),
      h('p', { class: 'practice-lead' }, `${items} lessons you have already beaten, drawn at random. Older lessons and bosses come up more often.`),
      h('ul', { class: 'practice-rules' },
        h('li', null, 'You start from the starter code. Your saved work stays untouched.'),
        h('li', null, h('strong', null, '3 XP'), ' for each item you get right, but none if you reveal the solution.'),
        h('li', null, 'Finishing a session keeps your daily streak alive.')),
      h('p', { class: `practice-xp${sessionsLeft > 0 ? '' : ' is-capped'}` }, icon('star'), xpLine),
      session && session.phase === 'playing' ? practiceDots(session.items, session.items.findIndex((i) => i.status === 'pending')) : null,
      actions)));
}

/**
 * renderPracticeSummary(el, { session, result, onAgain(), onHome() })
 * result = { earned, total, xp, capped, streak, sessionsLeft, achievements: [{ title, icon }] }
 */
export function renderPracticeSummary(el, { session, result, onAgain, onHome } = {}) {
  clear(el);
  el.classList.add('practice-view');
  const r = result || {};
  const perfect = r.total > 0 && r.earned === r.total;
  const rows = h('ul', { class: 'practice-results' }, session.items.map((it) =>
    h('li', { class: `practice-result is-${it.status}` },
      h('span', { class: 'practice-result-icon' }, icon(it.status === 'earned' ? 'check' : 'x')),
      h('span', { class: 'practice-result-title' }, it.title || it.key),
      h('span', { class: 'practice-result-tag' }, it.status === 'earned' ? 'Correct' : 'Not earned'))));
  const stat = (iconEl, value, label, cls = '') => h('div', { class: `stat ${cls}` }, h('span', { class: 'stat-icon' }, iconEl), h('span', { class: 'stat-value' }, String(value)), h('span', { class: 'stat-label' }, label));
  const streakN = r.streak || 0;
  const stats = h('div', { class: 'stats practice-stats', 'aria-label': 'Session results' },
    stat(icon('check'), `${r.earned}/${r.total}`, 'correct'),
    stat(icon('star'), `+${r.xp || 0}`, 'XP earned', 'is-xp'),
    stat(flame({ active: streakN > 0, size: 30 }), streakN, streakN === 1 ? 'day streak' : 'day streak', 'is-streak'));
  const notes = [];
  if (r.capped) notes.push(h('p', { class: 'practice-note is-capped' }, 'No XP this time: you have already used today\'s XP sessions. Come back tomorrow for more.'));
  else if (r.xp === 0) notes.push(h('p', { class: 'practice-note' }, 'No XP this round. Try again, and keep the solutions closed.'));
  else if (r.sessionsLeft === 0) notes.push(h('p', { class: 'practice-note' }, 'That was your last XP session for today. More practice stays open without XP.'));
  else notes.push(h('p', { class: 'practice-note' }, `${r.sessionsLeft} session${r.sessionsLeft === 1 ? '' : 's'} left today for XP.`));
  const ach = (r.achievements || []).map((a) => h('p', { class: 'practice-ach' }, h('span', { 'aria-hidden': 'true' }, a.icon || '\u{1F3C6}'), `Achievement unlocked: ${a.title}`));

  el.append(h('section', { class: 'practice-hero is-summary' },
    mascot({ mood: perfect ? 'cheer' : r.earned ? 'idle' : 'oops', size: 110 }),
    h('div', { class: 'practice-hero-main' },
      h('h1', null, perfect ? 'Flawless blade!' : r.earned ? 'Session complete' : 'Session finished'),
      h('p', { class: 'practice-lead' }, perfect ? 'Every item earned. Your skills are sharp.' : 'Review the ones you missed and come back for another round.'),
      practiceDots(session.items),
      stats, notes, ach, rows,
      h('div', { class: 'practice-actions' },
        button({ label: 'Practice again', icon: 'sword', kind: 'gold', cls: 'btn-lg', onClick: onAgain }),
        button({ label: 'Back to the quests', icon: 'map', kind: 'ghost', onClick: onHome })))));
}
