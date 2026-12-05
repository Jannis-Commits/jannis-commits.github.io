// Catalog: the realm overview with one card per course. Presentation only.
import { h, icon, clear, mascot, platformBadge, progressBar } from './components.js';
import { practiceCard } from './practice.js';

const DIFF = { beginner: 1, intermediate: 2, advanced: 3 };

function difficulty(level) {
  const n = DIFF[level] || 1;
  const pips = h('span', { class: 'diff-pips', 'aria-hidden': 'true' });
  for (let i = 1; i <= 3; i++) pips.append(h('i', { class: i <= n ? 'on' : '' }));
  return h('span', { class: 'diff', title: `Difficulty: ${level}` }, pips, h('span', null, level ? level[0].toUpperCase() + level.slice(1) : 'Beginner'));
}

/**
 * renderCatalog(el, { catalog, progressByCourse, mode, practice?, onOpenCourse(id) })
 * practice: { ready, poolSize, minLessons, sessionsLeft }; the "Daily practice" card is shown once `ready`
 * catalog: [{ id, title, tagline, description, icon, accent, platform, status, difficulty, order }]
 * progressByCourse: { [courseId]: { done, total, nextTitle? } }
 */
export function renderCatalog(el, { catalog = [], progressByCourse = {}, mode = 'pyodide', practice = null, onOpenCourse } = {}) {
  clear(el);
  el.classList.add('catalog-view');

  const inProgress = catalog.find((c) => {
    const p = progressByCourse[c.id];
    return p && p.done > 0 && p.done < p.total && c.status !== 'soon';
  });

  const hero = h('section', { class: 'hero' },
    h('div', { class: 'hero-copy' },
      h('h1', { class: 'hero-title' }, 'Choose your quest'),
      h('p', { class: 'hero-sub' }, 'Learn Python by doing. Every lesson earns XP, every chapter ends with a boss, and a daily streak keeps your flame alive.'),
      inProgress ? continueCard(inProgress, progressByCourse[inProgress.id], onOpenCourse) : null),
    h('div', { class: 'hero-art', 'aria-hidden': 'true' },
      h('div', { class: 'hero-bubble' }, inProgress ? 'Welcome back, adventurer.' : 'Ready when you are.'),
      mascot({ mood: inProgress ? 'idle' : 'cheer', size: 168 })));
  el.append(hero);
  if (practice && practice.ready) el.append(practiceCard({ ...practice, cls: 'practice-card-home' }));

  const grid = h('div', { class: 'course-grid' });
  [...catalog].sort((a, b) => (a.order || 0) - (b.order || 0)).forEach((c) => grid.append(courseCard(c, progressByCourse[c.id], mode, onOpenCourse)));
  el.append(grid);
}

function continueCard(c, p, onOpenCourse) {
  return h('button', {
    class: 'continue-card', type: 'button', style: { '--course': c.accent || '#f6c453' },
    onClick: () => onOpenCourse && onOpenCourse(c.id),
  },
    h('span', { class: 'continue-icon', 'aria-hidden': 'true' }, c.icon || '🐍'),
    h('span', { class: 'continue-text' },
      h('span', { class: 'continue-title' }, `Continue ${c.title}`),
      h('span', { class: 'continue-sub' }, p.nextTitle ? `Up next: ${p.nextTitle}` : `${p.done} of ${p.total} lessons done`)),
    h('span', { class: 'continue-go' }, icon('play')));
}

function courseCard(c, p, mode, onOpenCourse) {
  const soon = c.status === 'soon';
  const stub = c.status === 'stub';
  const featured = c.status === 'full';
  const done = p ? p.done : 0;
  const total = p ? p.total : 0;
  const pcOnlyHere = mode === 'pyodide' && c.platform === 'pc';

  const card = h(soon ? 'article' : 'button', {
    class: `course-card${featured ? ' is-featured' : ''}${soon ? ' is-soon' : ''}${stub ? ' is-stub' : ''}`,
    type: soon ? null : 'button',
    style: { '--course': c.accent || '#a183ff' },
    'aria-disabled': soon ? 'true' : null,
    'aria-label': soon ? `${c.title}. Coming soon.` : null,
    onClick: soon ? null : () => onOpenCourse && onOpenCourse(c.id),
  },
    h('span', { class: 'cc-icon', 'aria-hidden': 'true' }, c.icon || '📜'),
    h('span', { class: 'cc-main' },
      h('span', { class: 'cc-title' }, c.title),
      h('span', { class: 'cc-tagline' }, c.tagline || ''),
      featured && c.description ? h('span', { class: 'cc-desc' }, c.description) : null,
      h('span', { class: 'cc-badges' },
        platformBadge(c.platform),
        difficulty(c.difficulty),
        stub ? h('span', { class: 'chip chip-preview' }, 'Preview') : null)),
    h('span', { class: 'cc-foot' },
      soon ? h('span', { class: 'cc-soon' }, icon('lock'), 'Coming soon')
        : done > 0
          ? [progressBar({ value: done, max: total || 1, cls: 'bar-course', label: `${c.title} progress` }), h('span', { class: 'cc-count' }, done >= total && total ? 'Complete' : `${done} / ${total}`)]
          : h('span', { class: 'cc-start' }, stub ? 'Try the first chapter' : 'Not started', icon('chevronRight')),
      pcOnlyHere && !soon ? h('span', { class: 'cc-warn' }, icon('monitor'), 'Needs the PC server to run code') : null));
  return card;
}
