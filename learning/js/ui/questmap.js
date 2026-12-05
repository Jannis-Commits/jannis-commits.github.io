// Quest map: a course as a journey. Chapters are regions, lessons are stops on a winding
// trail, and every region ends with a boss. Presentation only.
import { h, icon, clear, mascot, progressBar, platformBadge, lessonTypeIcon, lessonTypeLabel, prettify } from './components.js';
import { toast } from './toast.js';
import { isChapterUnlock, nextLesson } from '../unlock.js';
import { mapEntrance } from './fx.js';

const ROW = 112;       // vertical distance between stops (px)
const PAD = 58;        // trail padding top/bottom (px)

/** Each region gets its own colour and skyline. */
const REGIONS = [
  { color: '#3fdc9a', scenery: 'forest' },
  { color: '#ff9d5c', scenery: 'peaks' },
  { color: '#5ccfff', scenery: 'waves' },
  { color: '#c79bff', scenery: 'towers' },
  { color: '#ffd166', scenery: 'peaks' },
  { color: '#ff7da0', scenery: 'forest' },
];

const SCENERY = {
  forest: 'M0 60V44l10-22 10 22 4-8 12-24 12 24 6-10 11 18 9-24 13 28 8-10 11-18 12 20 9-14 10 16 6-8 13-20 12 24V60Z',
  peaks: 'M0 60V40l28-30 14 18 22-24 30 38 16-14 26-22 28 34 20-12 30-18 26 36V60Z',
  waves: 'M0 60V34c14-10 28-10 42 0s28 10 42 0 28-10 42 0 28 10 42 0 28-10 42 0 28 10 42 0 28-10 42 0 28 10 42 0 28-10 42 0V60Z',
  towers: 'M0 60V30h10v-8h8v8h8V16h6v-8h6v8h6v14h10v-6h8v6h8V20h6v-8h6v8h6v10h12v-8h8v8h10V18h6v-8h6v8h6v12h10V60Z',
};

function xFor(i, total, isBoss) {
  if (isBoss) return 50;
  if (i === 0) return 36;
  return 50 + 28 * Math.sin(i * 1.18 + 0.25);
}

/**
 * done | current | pc | locked
 * `pc` = a PC-only lesson while the learner is online (Pyodide): it cannot run here, so it never blocks the
 * lessons after it. It stays uncompleted but can be opened (read) as long as nothing before it blocks.
 */
function lessonState(lesson, frontIdx, flatIdx, progress, skippable, blockIdx) {
  if (progress[lesson.key] && progress[lesson.key].done) return 'done';
  if (flatIdx === frontIdx) return 'current';
  if (skippable(lesson) && (blockIdx < 0 || flatIdx < blockIdx)) return 'pc';
  return 'locked';
}

/**
 * renderQuestMap(el, { course, progress, currentKey, mode, onOpenLesson(key) })
 * course: { id, title, tagline?, icon?, accent?, status?, chapters: [{ id, title, description, lessons: [{ key, slug, title, type, runtime, boss }] }] }
 * progress: { [lessonKey]: { done: true } }
 * mode 'pyodide': `runtime: pc` lessons are "PC only" nodes that never block the lessons after them.
 * course.unlock === 'chapter' (Projects): every chapter unlocks on its own, so each one has its own open stop; the
 * mascot and "Continue quest" follow the chapter the learner is working on (js/unlock.js).
 */
export function renderQuestMap(el, { course, progress = {}, currentKey = null, mode = 'pyodide', onOpenLesson } = {}) {
  clear(el);
  el.classList.add('questmap-view');
  const chapters = course.chapters || [];
  const flat = chapters.flatMap((c) => c.lessons.map((l) => ({ ...l, chapterId: c.id })));
  const isDone = (l) => !!(progress[l.key] && progress[l.key].done);
  // Online (Pyodide) a `runtime: pc` lesson cannot run, so it is skipped for unlocking purposes.
  const skippable = (l) => mode === 'pyodide' && l.runtime === 'pc';
  const doneCount = flat.filter(isDone).length;
  const chapterMode = isChapterUnlock(course);
  const blockIdx = flat.findIndex((l) => !isDone(l) && !skippable(l)); // first lesson that really blocks the way
  let curIdx = currentKey ? flat.findIndex((l) => l.key === currentKey) : -1;
  if (curIdx < 0 && chapterMode) {
    const nx = nextLesson(course, isDone, (l) => !skippable(l));
    curIdx = nx ? flat.findIndex((l) => l.key === nx.key) : -1;
  }
  if (curIdx < 0) curIdx = blockIdx;
  const allDone = flat.every(isDone);
  const current = curIdx < 0 ? null : flat[curIdx];
  const pcCount = mode === 'pyodide' ? flat.filter((l) => l.runtime === 'pc').length : 0;

  const accent = course.accent || '#f6c453';
  const head = h('header', { class: 'map-head', style: { '--course': accent } },
    h('a', { class: 'crumb', href: '#/' }, icon('chevronLeft'), 'All quests'),
    h('div', { class: 'map-title' },
      h('span', { class: 'map-icon', 'aria-hidden': 'true' }, course.icon || '🐍'),
      h('div', null,
        h('h1', null, course.title),
        course.tagline ? h('p', { class: 'map-tagline' }, course.tagline) : null)),
    h('div', { class: 'map-progress' },
      progressBar({ value: doneCount, max: flat.length || 1, cls: 'bar-course', label: 'Course progress' }),
      h('span', { class: 'map-count' }, `${doneCount} of ${flat.length} ${chapterMode ? 'milestones' : 'lessons'}`),
      current ? h('button', { class: 'btn btn-gold', type: 'button', onClick: () => onOpenLesson && onOpenLesson(current.key) },
        icon('play'), h('span', { class: 'btn-label' }, doneCount ? 'Continue quest' : 'Begin quest')) : h('span', { class: 'chip chip-done' }, allDone ? icon('trophy') : icon('monitor'),
        allDone ? (course.status === 'stub' || course.status === 'soon' ? 'Regions cleared' : 'Quest complete')
          : doneCount ? 'Online lessons cleared' : 'Needs the PC server')),
    pcCount ? h('p', { class: 'map-note' }, platformBadge('pc', { short: true }),
      `${pcCount} lesson${pcCount === 1 ? '' : 's'} here run only with the PyQuest PC server. Online you can read ${pcCount === 1 ? 'it' : 'them'} and skip ahead; the lessons after stay unlocked.`) : null);
  el.append(head);

  const map = h('div', { class: 'map' });
  let flatIdx = 0;

  chapters.forEach((ch, ci) => {
    const theme = REGIONS[ci % REGIONS.length];
    const n = ch.lessons.length;
    // Per-chapter unlocking: the chapter's own first undone lesson is its open stop and the only thing that can block it.
    let chBlock = blockIdx;
    let chFront = curIdx;
    if (chapterMode) {
      const rel = ch.lessons.findIndex((l) => !isDone(l) && !skippable(l));
      chBlock = rel < 0 ? -1 : flatIdx + rel;
      chFront = chBlock;
    }
    const states = ch.lessons.map((l, i) => lessonState(l, chFront, flatIdx + i, progress, skippable, chBlock));
    const chDone = states.filter((s) => s === 'done').length;
    const regionState = chDone === n ? 'cleared' : states.includes('current') || states.includes('pc') ? 'current' : 'locked';

    const H = PAD * 2 + (n - 1) * ROW;
    const pts = ch.lessons.map((l, i) => ({ x: xFor(i, n, l.boss), y: PAD + i * ROW }));
    const seg = (a, b) => `C ${a.x} ${a.y + ROW * 0.55}, ${b.x} ${b.y - ROW * 0.55}, ${b.x} ${b.y}`;
    const full = pts.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : seg(pts[i - 1], p))).join(' ');
    // progress trail runs up to the current stop (or whole way when cleared)
    let reach = states.lastIndexOf('done');
    if (states.includes('current')) reach = states.indexOf('current');
    reach = Math.max(0, Math.min(n - 1, reach));
    const walked = pts.slice(0, reach + 1).map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : seg(pts[i - 1], p))).join(' ');

    const trail = h('div', { class: `trail${states[0] === 'current' && flatIdx === curIdx ? ' has-pip-top' : ''}`, style: { height: H + 'px' } });
    trail.insertAdjacentHTML('beforeend',
      `<svg class="trail-svg" viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true">
        <path class="trail-base" d="${full}" vector-effect="non-scaling-stroke"/>
        ${walked && n > 1 && states.some((s) => s !== 'locked') ? `<path class="trail-walked" data-ch="${ch.id}" data-reach="${reach}" d="${walked}" vector-effect="non-scaling-stroke"/>` : ''}
      </svg>`);

    ch.lessons.forEach((l, i) => {
      const st = states[i];
      const boss = !!l.boss;
      const p = pts[i];
      const side = boss ? 'below' : p.x >= 50 ? 'left' : 'right';
      let ic;
      if (st === 'locked') ic = 'lock';
      else if (st === 'pc') ic = 'monitor';
      else if (st === 'done') ic = boss ? 'crown' : 'check';
      else ic = boss ? 'skull' : lessonTypeIcon(l.type);
      const pcLocked = skippable(l);
      const label = h('span', { class: 'node-label' },
        h('span', { class: 'node-name' }, l.title),
        h('span', { class: 'node-meta' }, boss ? 'Boss' : lessonTypeLabel(l.type),
          pcLocked ? h('span', { class: 'node-pc', title: 'Needs the PC server. Online you can skip it.' }, icon('monitor'), 'PC only') : null));
      const node = h('button', {
        class: `node is-${st === 'pc' ? 'pc-skip' : st}${boss ? ' is-boss' : ''} side-${side}${pcLocked ? ' is-pc' : ''}`, type: 'button',
        style: { left: p.x + '%', top: p.y + 'px' }, 'data-key': l.key,
        'aria-label': `${l.title}. ${boss ? 'Boss. ' : ''}${pcLocked && st !== 'done' ? 'PC only. ' : ''}${st === 'done' ? 'Completed' : st === 'current' ? 'Up next' : st === 'pc' ? 'Skippable online' : 'Locked'}`,
        'aria-current': st === 'current' ? 'step' : null,
        onClick: () => {
          if (st === 'locked') {
            const prev = flat[chFront];
            toast(prev ? `Finish "${prev.title}" first.` : 'Finish the earlier lessons first.', { kind: 'info', icon: 'lock' });
            return;
          }
          if (onOpenLesson) onOpenLesson(l.key);
        },
      }, h('span', { class: 'node-disc' }, icon(ic)), label);
      if (st === 'current' && flatIdx + i === curIdx) node.append(h('span', { class: 'node-pip', 'aria-hidden': 'true' }, mascot({ mood: 'idle', size: 62 })));
      trail.append(node);
    });

    const region = h('section', { class: `region is-${regionState}`, style: { '--region': theme.color }, 'aria-labelledby': `reg-${ci}` },
      h('header', { class: 'region-head' },
        h('svg', { class: 'region-scenery', viewBox: '0 0 400 60', preserveAspectRatio: 'xMaxYMax slice', 'aria-hidden': 'true', html: `<path d="${SCENERY[theme.scenery]}"/>` }),
        h('div', { class: 'region-text' },
          h('p', { class: 'region-no' }, chapterMode ? `Project ${ci + 1}` : `Region ${ci + 1}`),
          h('h2', { id: `reg-${ci}` }, ch.title),
          ch.description ? h('p', { class: 'region-desc' }, ch.description) : null,
          chapterMode || ch.recommended ? h('p', { class: 'region-meta' },
            chapterMode ? h('span', { class: 'region-tag' }, `${n} milestone${n === 1 ? '' : 's'}`) : null,
            ch.recommended ? h('span', { class: 'region-tag region-rec', title: 'Recommended before you start' },
              h('span', { 'aria-hidden': 'true' }, '\u{1F4CC}'), ch.recommended) : null) : null),
        h('div', { class: 'region-prog' },
          progressBar({ value: chDone, max: n, cls: 'bar-region', label: `${ch.title} progress` }),
          h('span', null, `${chDone} / ${n}`))),
      trail);
    map.append(region);
    flatIdx += n;
  });

  if (course.status === 'stub' || course.status === 'soon') {
    map.append(h('div', { class: 'map-more' }, mascot({ mood: 'think', size: 64 }),
      h('p', null, 'The map ends here for now. More regions are being charted.')));
  } else if (allDone) {
    map.append(h('div', { class: 'map-more is-win' }, mascot({ mood: 'cheer', size: 72 }),
      h('p', null, 'Every region cleared. The realm is yours.')));
  }
  el.append(map);

  mapEntrance(el, course.id);   // newly unlocked stops pop, the walked trail draws in (js/ui/fx.js; skipped for reduced motion)

  // Bring the current stop into view.
  const cur = el.querySelector('.node.is-current');
  if (cur) requestAnimationFrame(() => cur.scrollIntoView({ block: 'center', behavior: 'auto' }));
  return { destroy() { clear(el); } };
}
