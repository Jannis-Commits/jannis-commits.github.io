// PyQuest boot. For now it runs on MOCK data (js/mock.js) so every route is browsable.
// Integration phase: replace the `data` and `game` objects below with content.js, state.js,
// gamify.js and runtime/index.js. The UI modules do not change.
//
// Dev switches: ?mode=server shows the "PC server" look and unlocks pc lessons.
import { renderTopbar, h, clear, mascot, button } from './ui/components.js';
import { renderCatalog } from './ui/catalog.js';
import { renderQuestMap } from './ui/questmap.js';
import { renderLesson } from './ui/lesson.js';
import { renderProfile } from './ui/profile.js';
import { toast, xpToast, celebrateLevelUp, celebrateAchievement } from './ui/toast.js';
import { startRouter, navigate, hrefs } from './router.js';
import * as mock from './mock.js';

/* ------------------------------------------------ data + game (mock for now) */

const data = { loadCatalog: mock.loadCatalog, loadCourse: mock.loadCourse, loadLesson: mock.loadLesson };

const params = new URLSearchParams(location.search);
const mode = params.get('mode') === 'server' ? 'server' : 'pyodide';
const modeInfo = mode === 'server' ? { python: '3.12.4' } : { python: '3.14 (Pyodide)' };
const canRun = (lesson) => !(lesson.runtime === 'pc' && mode === 'pyodide');

const game = {
  xp: 340,
  streak: { current: 6, best: 9, activeToday: true },
  progress: mock.makeMockProgress(),
  achievements: mock.makeMockAchievements(),
  drafts: {},
  settings: { fontSize: 15, sound: false },
  hintsUsed: {},
};

let courseCache = null;
async function pythonBasics() { return courseCache || (courseCache = await data.loadCourse('python-basics')); }

async function currentStats() {
  const c = await pythonBasics();
  const flat = c.chapters.flatMap((ch) => ch.lessons);
  const lessonsDone = flat.filter((l) => game.progress[l.key] && game.progress[l.key].done).length;
  const bossesDone = flat.filter((l) => l.boss && game.progress[l.key] && game.progress[l.key].done).length;
  return mock.statsFor({ xp: game.xp, streak: game.streak, lessonsDone, lessonsTotal: flat.length, bossesDone });
}

/* ------------------------------------------------------------------ shell */

const topbarEl = document.getElementById('topbar');
const viewEl = document.getElementById('view');
const appEl = document.getElementById('app');
let topbar = null;

async function refreshTopbar() {
  const s = await currentStats();
  if (!topbar) topbar = renderTopbar(topbarEl, { stats: s, mode, modeInfo });
  else topbar.update(s);
  return s;
}

function setView(name, title) {
  appEl.dataset.route = name;
  document.title = title ? `${title} - PyQuest` : 'PyQuest';
  if (topbar) topbar.setActive(name === 'profile' ? 'profile' : 'home');
  viewEl.scrollTop = 0;
}

/* ----------------------------------------------------------------- routes */

async function homeRoute() {
  setView('home', 'Quests');
  clear(viewEl);
  const catalog = await data.loadCatalog();
  const progressByCourse = {};
  for (const c of catalog) {
    const course = await data.loadCourse(c.id);
    const flat = course.chapters.flatMap((ch) => ch.lessons);
    const done = flat.filter((l) => game.progress[l.key] && game.progress[l.key].done).length;
    const next = flat.find((l) => !(game.progress[l.key] && game.progress[l.key].done));
    progressByCourse[c.id] = { done, total: flat.length, nextTitle: next && done ? next.title : null };
  }
  const root = h('div', { class: 'page' });
  viewEl.append(root);
  renderCatalog(root, { catalog, progressByCourse, mode, onOpenCourse: (id) => navigate(hrefs.course(id)) });
}

async function courseRoute({ courseId }) {
  const course = await data.loadCourse(courseId);
  setView('course', course.title);
  clear(viewEl);
  const root = h('div', { class: 'page page-map' });
  viewEl.append(root);
  renderQuestMap(root, { course, progress: game.progress, mode, onOpenLesson: (key) => navigate(hrefs.lessonKey(key)) });
}

async function lessonRoute({ courseId, chapterId, slug }) {
  const lesson = await data.loadLesson(courseId, chapterId, slug);
  setView('lesson', lesson.title);
  clear(viewEl);
  const root = h('div', { class: 'lesson-host' });
  viewEl.append(root);

  let ctl = null;
  let timers = [];
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); };
  const isDone = () => !!(game.progress[lesson.key] && game.progress[lesson.key].done);

  async function complete() {
    if (isDone()) return;
    const before = await currentStats();
    game.progress[lesson.key] = { done: true };
    game.xp += lesson.xp || 0;
    const after = await refreshTopbar();
    ctl.markComplete({ xpGained: lesson.xp || 0 });
    xpToast(lesson.xp || 0);
    if (after.level > before.level) await celebrateLevelUp({ level: after.level, title: after.title, previousTitle: before.title });
    const noHints = lesson.boss && !game.hintsUsed[lesson.key];
    const pure = game.achievements.find((a) => a.id === 'no-hints');
    if (noHints && pure && !pure.unlockedAt) { pure.unlockedAt = new Date().toISOString(); await celebrateAchievement(pure); }
  }

  function simulate(code, stdin, isCheck) {
    ctl.clearOutput();
    ctl.setRunning(true);
    ctl.setStatus(mode === 'server' ? 'Running on your PC...' : 'Loading Python...');
    const res = mock.mockExecute({ code, stdin, check: lesson.check, tests: lesson.tests, expected: lesson.expected, lesson });
    later(() => ctl.setStatus('Running...'), 350);
    let t = 600;
    for (const line of (res.stdout || '').split('\n').filter((l, i, a) => l || i < a.length - 1)) { later(() => ctl.appendOutput('stdout', line + '\n'), t); t += 160; }
    later(() => {
      ctl.setRunning(false);
      ctl.setStatus('');
      ctl.showResult(res, { mode: isCheck ? 'check' : 'run' });
      if (isCheck && res.ok) complete();
    }, t + 200);
  }

  ctl = renderLesson(root, {
    lesson, mode, canRun: canRun(lesson), savedCode: game.drafts[lesson.key] ?? null, done: isDone(), fontSize: game.settings.fontSize,
    onRun: (code, stdin) => simulate(code, stdin, false),
    onSubmit: (code, stdin) => {
      if (lesson.type === 'output') {
        const ok = mock.checkAnswer(code, lesson.expected);
        ctl.showResult({ ok }, { mode: 'check' });
        if (ok) complete();
      } else simulate(code, stdin, true);
    },
    onStop: () => { timers.forEach(clearTimeout); timers = []; ctl.setRunning(false); ctl.setStatus(''); ctl.appendOutput('stderr', 'Stopped.\n'); },
    onCodeChange: (code) => { game.drafts[lesson.key] = code; },
    onComplete: complete,
    onRevealHint: () => { game.hintsUsed[lesson.key] = true; },
    onRevealSolution: () => { game.hintsUsed[lesson.key] = true; },
    onNext: () => lesson.next && navigate(hrefs.lessonKey(lesson.next.key)),
  });

  return () => { timers.forEach(clearTimeout); ctl.destroy(); };
}

async function profileRoute() {
  setView('profile', 'Hero');
  clear(viewEl);
  const stats = await currentStats();
  const root = h('div', { class: 'page page-profile' });
  viewEl.append(root);
  renderProfile(root, {
    stats, achievements: game.achievements, settings: game.settings,
    onSettings: (s) => { game.settings = s; },
    onExport: () => 'PYQ1:' + btoa(JSON.stringify({ xp: game.xp, mock: true })),
    onImport: (code) => { if (!/^PYQ1:/.test(code)) return { ok: false, error: 'That does not look like a PyQuest save code.' }; toast('Imported (mock).', { kind: 'success' }); },
    onReset: async () => { game.xp = 0; game.progress = {}; game.streak = { current: 0, best: 0, activeToday: false }; await refreshTopbar(); toast('Progress erased (mock).', { kind: 'info' }); navigate(hrefs.home()); },
  });
}

function notFound() {
  setView('home', 'Not found');
  clear(viewEl);
  viewEl.append(h('div', { class: 'page notfound' }, mascot({ mood: 'oops', size: 120 }), h('h1', null, 'This path leads nowhere'),
    h('p', null, 'That page is not on the map.'), button({ label: 'Back to the quests', kind: 'gold', onClick: () => navigate(hrefs.home()) })));
}

function onError(e) {
  console.error(e);
  clear(viewEl);
  viewEl.append(h('div', { class: 'page notfound' }, mascot({ mood: 'oops', size: 120 }), h('h1', null, 'Something broke'), h('p', null, String(e && e.message || e)),
    button({ label: 'Back to the quests', kind: 'gold', onClick: () => navigate(hrefs.home()) })));
}

/* ------------------------------------------------------------------- boot */

await refreshTopbar();
startRouter({ home: homeRoute, course: courseRoute, lesson: lessonRoute, profile: profileRoute, notFound, error: onError });

// Dev hooks for poking at overlays from the console.
window.__pq = { toast, celebrateLevelUp, celebrateAchievement, game, mode };
