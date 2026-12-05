// PyQuest boot: wires content (content.js), progress (state.js), game rules (gamify.js) and the code runtime
// (runtime/index.js) to the UI modules in js/ui/. The UI modules are pure renderers with callbacks.
//
// Dev switches (URL query): ?runtime=pyodide|server  force a runtime,  ?pyodide=<base>  Pyodide base URL,
//                           ?content=<base>          load courses from another folder (e.g. tools/fixtures/courses).
import { renderTopbar, h, clear, mascot, button } from './ui/components.js';
import { renderCatalog } from './ui/catalog.js';
import { renderQuestMap } from './ui/questmap.js';
import { renderLesson } from './ui/lesson.js';
import { renderProfile } from './ui/profile.js';
import { toast, xpToast, celebrateLevelUp, celebrateAchievement } from './ui/toast.js';
import { startRouter, navigate, hrefs } from './router.js';
import { loadCatalog, loadCourse, loadLesson, normalizeOutput, setContentBase } from './content.js';
import * as store from './state.js';
import { completeLesson, getStats, getAchievements, consultOracle, snippetsSaved } from './gamify.js';
import { initSound, playSound } from './sound.js';
import { initRuntime, getMode, getInfo, canRun, execute, warmup } from './runtime/index.js';
import * as practiceLogic from './practice.js';
import { PRACTICE, practiceStatus, awardPracticeItem, finishPracticeSession } from './gamify.js';
import { renderPracticeIntro, renderPracticeSummary } from './ui/practice.js';
import { blockerOf, nextLesson } from './unlock.js';
import { initPwa } from './pwa.js';

initSound();   // sound is off until the learner turns it on; this only installs the gesture unlock and the button tap

const params = new URLSearchParams(location.search);
if (params.get('content')) setContentBase(params.get('content'));

/* --------------------------------------------------------------- courses */

const courseCache = new Map();   // id -> merged course (catalog fields + course.json)
const missingCourses = new Set(); // ids whose course.json could not be loaded (not written yet)
let catalogCache = null;

async function getCatalog() {
  if (!catalogCache) catalogCache = await loadCatalog();
  return catalogCache;
}

/** course.json merged with its catalog entry (icon, accent, tagline, status ...). Throws if course.json is missing. */
async function getCourse(id) {
  if (courseCache.has(id)) return courseCache.get(id);
  const entry = (await getCatalog()).find((c) => c.id === id) || {};
  let course;
  try { course = await loadCourse(id); } catch (e) { missingCourses.add(id); throw e; }
  const merged = { ...entry, ...course };
  // A full course whose chapters are not all written yet behaves like a preview (no "course complete").
  if (entry.status === 'full' && entry.chapterCount && course.chapters.length < entry.chapterCount) merged.status = 'stub';
  courseCache.set(id, merged);
  return merged;
}

const flatLessons = (course) => course.chapters.flatMap((ch) => ch.lessons);
const hasProgress = (courseId) => Object.keys(store.getState().lessons).some((k) => k.startsWith(courseId + '/') && store.getState().lessons[k].done);

/** Courses are fetched lazily: the full course and any course the learner has progress in. Stubs are fetched when opened. */
async function loadKnownCourses() {
  const catalog = await getCatalog();
  await Promise.all(catalog.filter((c) => c.status === 'full' || hasProgress(c.id)).map((c) => getCourse(c.id).catch(() => null)));
}

const lessonsTotal = () => [...courseCache.values()].reduce((n, c) => n + flatLessons(c).length, 0);
/** What the achievements need to know about the loaded courses: chapters with their lesson keys (read from course.json, never hard-coded). */
function coursesInfo() {
  const out = {};
  for (const [id, c] of courseCache) {
    out[id] = {
      chapterCount: c.chapterCount || 0,
      chapters: c.chapters.map((ch) => ({ id: ch.id, keys: ch.lessons.map((l) => l.key), quizKeys: ch.lessons.filter((l) => l.type === 'quiz').map((l) => l.key) })),
    };
  }
  return out;
}
const currentStats = () => getStats(store.getState(), { lessonsTotal: lessonsTotal() });

/** The Oracle gave an answer: the first one unlocks "Consulted the Oracle". */
async function onOracleUse() {
  const unlocked = consultOracle(store.getState());
  if (!unlocked.length) return;
  store.save();
  for (const a of unlocked) await celebrateAchievement(a);
}

/** The Playground saved a snippet (it dispatches `pyquest:snippets` with { count }): 5 snippets unlock "Tinkerer". */
window.addEventListener('pyquest:snippets', async (e) => {
  const unlocked = snippetsSaved(store.getState(), e && e.detail && e.detail.count);
  if (!unlocked.length) return;
  store.save();
  for (const a of unlocked) await celebrateAchievement(a);
});

/* ------------------------------------------------------------------ shell */

const topbarEl = document.getElementById('topbar');
const viewEl = document.getElementById('view');
const appEl = document.getElementById('app');
let topbar = null;
let router = null;
let lessonCtx = null;   // the open lesson: { key, wasDone, busy() }, for the cross-tab sync below

function refreshTopbar() {
  const s = currentStats();
  if (!topbar) topbar = renderTopbar(topbarEl, { stats: s, mode: getMode(), modeInfo: getInfo() });
  else topbar.update(s);
  return s;
}

function setView(name, title) {
  appEl.dataset.route = name;
  document.title = title ? `${title} - PyQuest` : 'PyQuest';
  if (topbar) topbar.setActive(name === 'profile' ? 'profile' : name === 'playground' ? 'playground' : 'home');
  viewEl.scrollTop = 0;
}

function notFound(message = 'That page is not on the map.', title = 'This path leads nowhere') {
  setView('home', 'Not found');
  clear(viewEl);
  viewEl.append(h('div', { class: 'page notfound' }, mascot({ mood: 'oops', size: 120 }), h('h1', null, title),
    h('p', null, message), button({ label: 'Back to the quests', kind: 'gold', onClick: () => navigate(hrefs.home()) })));
}

function comingSoon(entry) {
  setView('home', entry.title || 'Coming soon');
  clear(viewEl);
  viewEl.append(h('div', { class: 'page notfound coming-soon' }, mascot({ mood: 'think', size: 120 }),
    h('h1', null, `${entry.title || 'This course'}: coming soon`),
    h('p', null, 'The map for this course is still being charted. Check back soon, adventurer.'),
    button({ label: 'Back to the quests', kind: 'gold', onClick: () => navigate(hrefs.home()) })));
}

function onError(e) {
  console.error(e);
  clear(viewEl);
  viewEl.append(h('div', { class: 'page notfound' }, mascot({ mood: 'oops', size: 120 }), h('h1', null, 'Something broke'), h('p', null, String((e && e.message) || e)),
    button({ label: 'Back to the quests', kind: 'gold', onClick: () => navigate(hrefs.home()) })));
}

/* ----------------------------------------------------------------- routes */

async function homeRoute() {
  setView('home', 'Quests');
  clear(viewEl);
  const catalog = await getCatalog();
  await loadKnownCourses();
  const progress = store.progressMap();
  const progressByCourse = {};
  const shown = catalog.map((c) => {
    const course = courseCache.get(c.id);
    const flat = course ? flatLessons(course) : [];
    const done = flat.filter((l) => progress[l.key] && progress[l.key].done).length;
    // PC-only lessons are skipped online; `unlock: "chapter"` courses (Projects) continue in the started chapter
    const next = course ? nextLesson(course, (l) => !!(progress[l.key] && progress[l.key].done), canRun) : null;
    progressByCourse[c.id] = { done, total: flat.length, nextTitle: next && done ? next.title : null };
    // A course whose course.json is missing is shown as "Coming soon".
    return missingCourses.has(c.id) ? { ...c, status: 'soon' } : c;
  });
  const root = h('div', { class: 'page' });
  viewEl.append(root);
  renderCatalog(root, { catalog: shown, progressByCourse, mode: getMode(), practice: practiceInfo(), onOpenCourse: (id) => navigate(hrefs.course(id)) });
}

async function courseRoute({ courseId }) {
  let course;
  try { course = await getCourse(courseId); } catch (e) {
    const entry = (await getCatalog()).find((c) => c.id === courseId);
    if (!entry) return notFound('There is no such course.');
    console.warn(`[PyQuest] course "${courseId}" has no course.json yet`);
    return comingSoon(entry);
  }
  setView('course', course.title);
  clear(viewEl);
  const root = h('div', { class: 'page page-map' });
  viewEl.append(root);
  renderQuestMap(root, { course, progress: store.progressMap(), mode: getMode(), onOpenLesson: (key) => navigate(hrefs.lessonKey(key)) });
}

/** Request for the harness (docs/ARCHITECTURE.md). GUI lessons are imported, not run as __main__, when checked. */
function buildRequest(lesson, code, stdin, isCheck) {
  const req = { mode: isCheck ? 'check' : 'run', code, stdin: stdin || '', check: lesson.check, tests: lesson.tests, expected: lesson.expected };
  if (lesson.gui) { req.gui = true; req.as_main = !isCheck; }
  if (!isCheck && getMode() === 'server') req.interactive = true;   // PC server: input() can ask the learner live
  if (lesson.files && Object.keys(lesson.files).length) req.files = lesson.files;   // `<lang> file:<name>` fences
  return req;
}

async function lessonRoute({ courseId, chapterId, slug }) {
  let lesson, course;
  try {
    course = await getCourse(courseId);
    lesson = await loadLesson(courseId, chapterId, slug);
  } catch (e) {
    console.warn('[PyQuest] cannot open lesson', e);
    if (navigator.onLine === false) return notFound('This lesson is not saved for offline use yet. Open it once while you are online.', 'You are offline');
    return notFound('That lesson is not on the map.');
  }
  const key = lesson.key;
  const flat = flatLessons(course);
  const idx = flat.findIndex((l) => l.key === key);
  if (idx < 0) return notFound('That lesson is not on the map.');
  // Lessons unlock in order: every earlier lesson of the course must be done. Online (Pyodide), PC-only lessons
  // cannot run, so they are skipped here: they never block the lessons after them (canRun is true in PC mode).
  // With `"unlock": "chapter"` (Projects) the order only counts within the lesson's own chapter.
  const blocker = blockerOf(course, key, (l) => store.isDone(l.key), canRun);
  if (blocker && !store.isDone(key)) {
    toast(`Finish "${blocker.title}" first.`, { kind: 'info', icon: 'lock' });
    navigate(hrefs.course(courseId));
    return;
  }

  setView('lesson', lesson.title);
  clear(viewEl);
  const root = h('div', { class: 'lesson-host' });
  viewEl.append(root);

  const chapter = course.chapters.find((ch) => ch.id === chapterId);
  const chapterKeys = chapter ? chapter.lessons.map((l) => l.key) : [];
  const courseKeys = course.status === 'full' ? flat.map((l) => l.key) : undefined;
  const entry = () => store.lessonEntry(key) || {};
  let ctl = null;
  let active = null;      // the running execute() handle
  let completing = false;
  let alive = true;
  lessonCtx = { key, wasDone: store.isDone(key), busy: () => !!active || completing };

  async function complete() {
    if (completing || store.isDone(key)) return;
    completing = true;
    const res = completeLesson(store.getState(), lesson, {
      usedHints: !!entry().hinted, usedSolution: !!entry().peeked, mode: getMode(), chapterKeys, courseKeys, courses: coursesInfo(),
    });
    store.save();
    refreshTopbar();
    if (alive) ctl.markComplete({ xpGained: res.xpGained });
    if (res.xpGained) xpToast(res.xpGained);
    if (res.levelUp) await celebrateLevelUp(res.levelUp);
    for (const a of res.newAchievements) await celebrateAchievement(a);
  }

  async function runCode(code, stdin, isCheck) {
    ctl.clearOutput();
    ctl.setRunning(true);
    ctl.setStatus(getMode() === 'server' ? 'Running on your PC...' : '');
    const run = execute(buildRequest(lesson, code, stdin, isCheck), {
      onOutput: (stream, text) => ctl.appendOutput(stream, text),
      onStatus: (text) => ctl.setStatus(text),
    });
    active = run;
    if (run.interactive) ctl.setInteractive(true, (text) => run.sendInput(text));
    const res = await run.result;
    if (!alive || active !== run) return;
    active = null;
    ctl.setRunning(false);
    ctl.setStatus('');
    const errType = res.error && res.error.type;
    if (res.error && errType !== 'Stopped' && errType !== 'HarnessError' && errType !== 'Offline') store.markError(key);
    if (errType === 'Stopped') { ctl.appendOutput('stderr', 'Stopped.\n'); return; }
    ctl.showResult(res, { mode: isCheck ? 'check' : 'run' });
    if (isCheck) {
      playSound(res.ok ? 'correct' : 'wrong');
      if (!store.isDone(key)) store.markAttempt(key);
      if (res.ok) await complete();
    }
  }

  function checkAnswer(answer) {
    const ok = normalizeOutput(answer) === normalizeOutput(lesson.expected);
    ctl.showResult({ ok }, { mode: 'check' });
    playSound(ok ? 'correct' : 'wrong');
    if (!store.isDone(key)) store.markAttempt(key);
    if (ok) complete();
  }

  ctl = renderLesson(root, {
    lesson, mode: getMode(), canRun: canRun(lesson), savedCode: store.getDraft(key), done: store.isDone(key), fontSize: store.getState().settings.fontSize,
    onRun: (code, stdin) => runCode(code, stdin, false),
    onSubmit: (codeOrAnswer, stdin) => (lesson.type === 'output' ? checkAnswer(codeOrAnswer) : runCode(codeOrAnswer, stdin, true)),
    onStop: () => { if (active) active.stop(); },
    onCodeChange: (code) => store.setDraft(key, code),
    onComplete: complete,
    onOracleUse,
    onQuizWrong: () => { if (!store.isDone(key)) store.markQuizMiss(key); },
    onRevealHint: () => { if (!store.isDone(key)) store.markHint(key); },
    onRevealSolution: () => { if (!store.isDone(key)) store.markSolution(key); },
    onNext: () => lesson.next && navigate(hrefs.lessonKey(lesson.next.key)),
  });

  // Start loading Pyodide while the learner reads.
  if (lesson.type === 'code' && canRun(lesson) && getMode() === 'pyodide') warmup().catch(() => {});

  return () => {
    alive = false;
    lessonCtx = null;
    if (active) active.stop();
    store.save();
    ctl.destroy();
  };
}

/** Free playground (js/ui/playground.js, loaded on demand). `code` = a shared snippet from #/playground?code=... */
async function playgroundRoute({ code }) {
  setView('playground', 'Playground');
  clear(viewEl);
  const root = h('div', { class: 'lesson-host playground-host' });
  viewEl.append(root);
  const { renderPlayground } = await import('./ui/playground.js');
  return renderPlayground(root, { sharedCode: code, fontSize: store.getState().settings.fontSize, onOracleUse });
}

async function profileRoute() {
  setView('profile', 'Hero');
  clear(viewEl);
  await loadKnownCourses();
  const root = h('div', { class: 'page page-profile' });
  viewEl.append(root);
  const state = store.getState();
  renderProfile(root, {
    stats: currentStats(), achievements: getAchievements(state), settings: state.settings, practice: practiceInfo(),
    onSettings: (s) => store.setSettings(s),
    onExport: () => store.exportCode(),
    onImport: async (code) => {
      try { store.importCode(code); } catch (e) { return { ok: false, error: e.message }; }
      await loadKnownCourses();
      refreshTopbar();
      toast('Progress imported.', { kind: 'success' });
      navigate(hrefs.profile());
    },
    onReset: () => {
      store.resetState();
      refreshTopbar();
      toast('Progress erased. A fresh adventure begins.', { kind: 'info' });
      navigate(hrefs.home());
    },
  });
}

/* --------------------------------------------------------------- practice */

// Practice mode: 5 random finished lessons replayed from their starter code. Nothing about the lessons' own
// progress changes. The session lives in sessionStorage (js/practice.js); only the counters are saved with the progress.
const practicePoolNow = () => practiceLogic.practicePool([...courseCache.values()], store.getState(), canRun);

/** What the entry cards (home, profile) and the practice page need to know. */
function practiceInfo() {
  const poolSize = practicePoolNow().length;
  return { ready: poolSize >= PRACTICE.minLessons, poolSize, minLessons: PRACTICE.minLessons, sessionsLeft: practiceStatus(store.getState()).sessionsLeft };
}

function startPractice() {
  const pool = practicePoolNow();
  if (pool.length < PRACTICE.minLessons) { navigate(hrefs.practice()); return; }
  const session = practiceLogic.newSession(practiceLogic.pickSession(pool), {
    xpEligible: practiceStatus(store.getState()).sessionsLeft > 0, day: store.localDay(),
  });
  practiceLogic.saveSession(session);
  navigate(hrefs.practice(1));
}

async function finishPractice(session) {
  if (session.phase === 'done') { navigate(hrefs.practice()); return; }
  for (const it of session.items) if (it.status === 'pending') it.status = 'missed';
  const res = finishPracticeSession(store.getState());
  store.save();
  refreshTopbar();
  session.phase = 'done';
  session.result = {
    earned: session.items.filter((i) => i.status === 'earned').length, total: session.items.length,
    xp: session.xpTotal, capped: !session.xpEligible, streak: res.streak.current, sessionsLeft: res.sessionsLeft,
    achievements: res.newAchievements.map((a) => ({ title: a.title, icon: a.icon })),
  };
  practiceLogic.saveSession(session);
  navigate(hrefs.practice());
  playSound('practiceDone');
  for (const a of res.newAchievements) await celebrateAchievement(a);
}

async function practiceRoute({ item }) {
  await loadKnownCourses();
  const session = practiceLogic.loadSession();
  if (item === null) return practiceHome(session);
  return practiceItem(session, item - 1);
}

function practiceHome(session) {
  setView('practice', 'Practice');
  clear(viewEl);
  const root = h('div', { class: 'page page-practice' });
  viewEl.append(root);
  if (session && session.phase === 'done') {
    renderPracticeSummary(root, {
      session, result: session.result,
      onAgain: () => { practiceLogic.clearSession(); startPractice(); },
      onHome: () => { practiceLogic.clearSession(); navigate(hrefs.home()); },
    });
    return;
  }
  const info = practiceInfo();
  renderPracticeIntro(root, {
    ...info, size: PRACTICE.sessionSize, session,
    onStart: startPractice,
    onResume: () => navigate(hrefs.practice(Math.max(1, practiceLogic.firstPending(session) + 1))),
    onHome: () => navigate(hrefs.home()),
  });
}

async function practiceItem(session, idx) {
  if (!session || session.phase !== 'playing' || idx >= session.items.length) { navigate(hrefs.practice()); return; }
  const it = session.items[idx];
  const isLast = idx === session.items.length - 1;
  const goNext = () => (isLast ? finishPractice(session) : navigate(hrefs.practice(idx + 2)));
  let lesson;
  try {
    const [courseId, chapterId, slug] = it.key.split('/');
    lesson = await loadLesson(courseId, chapterId, slug);
  } catch (e) {
    console.warn('[PyQuest] practice lesson is gone, skipping it', e);
    if (it.status === 'pending') it.status = 'missed';
    practiceLogic.saveSession(session);
    goNext();
    return;
  }

  setView('lesson', `Practice ${idx + 1}/${session.items.length}`);
  clear(viewEl);
  const root = h('div', { class: 'lesson-host' });
  viewEl.append(root);

  let ctl = null;
  let active = null;
  let completing = false;
  let alive = true;

  async function complete() {
    if (completing) return;
    completing = true;
    let xp = 0;
    let note = '';
    let levelUp = null;
    if (it.status === 'pending') {
      if (it.revealed) { it.status = 'missed'; note = 'Solution revealed: this one earns no XP.'; }
      else {
        it.status = 'earned';
        if (session.xpEligible) {
          const r = awardPracticeItem(store.getState());
          xp = r.xpGained;
          levelUp = r.levelUp || null;
          session.xpTotal = (session.xpTotal || 0) + xp;
          store.save();
          refreshTopbar();
        } else note = 'No XP this session: today\'s XP sessions are used up.';
      }
      practiceLogic.saveSession(session);
    } else note = 'Already counted in this session.';
    if (alive) ctl.markComplete({ xpGained: xp, note });
    if (xp) xpToast(xp);
    if (levelUp) await celebrateLevelUp(levelUp);
  }

  async function runCode(code, stdin, isCheck) {
    ctl.clearOutput();
    ctl.setRunning(true);
    ctl.setStatus(getMode() === 'server' ? 'Running on your PC...' : '');
    const run = execute(buildRequest(lesson, code, stdin, isCheck), {
      onOutput: (stream, text) => ctl.appendOutput(stream, text),
      onStatus: (text) => ctl.setStatus(text),
    });
    active = run;
    if (run.interactive) ctl.setInteractive(true, (text) => run.sendInput(text));
    const res = await run.result;
    if (!alive || active !== run) return;
    active = null;
    ctl.setRunning(false);
    ctl.setStatus('');
    if (res.error && res.error.type === 'Stopped') { ctl.appendOutput('stderr', 'Stopped.\n'); return; }
    ctl.showResult(res, { mode: isCheck ? 'check' : 'run' });
    if (isCheck) playSound(res.ok ? 'correct' : 'wrong');
    if (isCheck && res.ok) await complete();
  }

  function checkAnswer(answer) {
    const ok = normalizeOutput(answer) === normalizeOutput(lesson.expected);
    ctl.showResult({ ok }, { mode: 'check' });
    playSound(ok ? 'correct' : 'wrong');
    if (ok) complete();
  }

  ctl = renderLesson(root, {
    lesson: { ...lesson, prev: null, next: null }, mode: getMode(), canRun: canRun(lesson),
    savedCode: null,   // always the starter code, never the saved draft
    done: false, fontSize: store.getState().settings.fontSize,
    onRun: (code, stdin) => runCode(code, stdin, false),
    onSubmit: (codeOrAnswer, stdin) => (lesson.type === 'output' ? checkAnswer(codeOrAnswer) : runCode(codeOrAnswer, stdin, true)),
    onStop: () => { if (active) active.stop(); },
    onCodeChange: () => {},   // the practice attempt never overwrites the saved draft
    onComplete: complete,
    onOracleUse,
    onRevealHint: () => {},
    onRevealSolution: () => { it.revealed = true; practiceLogic.saveSession(session); },
    onNext: goNext,
    practice: {
      index: idx + 1, total: session.items.length, isLast, statuses: session.items.map((i) => i.status),
      onSkip: () => { if (it.status === 'pending') { it.status = 'missed'; practiceLogic.saveSession(session); } goNext(); },
    },
  });
  if (lesson.type === 'code' && getMode() === 'pyodide') warmup().catch(() => {});

  return () => {
    alive = false;
    if (active) active.stop();
    store.save();
    ctl.destroy();
  };
}

/* ------------------------------------------------------------------- boot */

await initRuntime();
try { await loadKnownCourses(); } catch (e) { console.warn('[PyQuest] could not preload courses', e); }
refreshTopbar();
initPwa();   // service worker + offline/update handling (no-op where service workers are unavailable)
router = startRouter({ home: homeRoute, course: courseRoute, lesson: lessonRoute, profile: profileRoute, playground: playgroundRoute, practice: practiceRoute, notFound: () => notFound(), error: onError });

/* ------------------------------------------------------- two tabs: keep in sync */

// Another tab saved progress (storage events only fire in the OTHER tabs). Reload it so this tab never overwrites
// newer progress with its stale copy, then refresh the top bar and the current view. A draft that is being typed
// here is kept (state.reloadFromStorage merges it), and an open lesson is only re-rendered when it was just
// completed elsewhere (never while code is running; the re-render restores the draft).
let syncing = Promise.resolve();
window.addEventListener('storage', (e) => {
  if (e.storageArea && e.storageArea !== window.localStorage) return;
  if (e.key !== null && e.key !== store.SAVE_KEY) return;
  syncing = syncing.then(syncFromOtherTab).catch((err) => console.warn('[PyQuest] sync failed', err));
});

async function syncFromOtherTab() {
  store.reloadFromStorage();   // keeps drafts that are still being typed here
  await loadKnownCourses();
  refreshTopbar();
  const route = appEl.dataset.route;
  if (route === 'lesson') {
    const cur = lessonCtx;
    if (cur && !cur.wasDone && store.isDone(cur.key) && !cur.busy()) router.refresh();
  } else if (route === 'home' || route === 'course' || route === 'profile') {
    router.refresh();
  }
}

// Dev hooks for poking at things from the console.
window.__pq = { toast, celebrateLevelUp, celebrateAchievement, store, mode: getMode() };
