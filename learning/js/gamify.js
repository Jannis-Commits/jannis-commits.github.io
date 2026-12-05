// Game rules: XP -> level, titles, daily streak, achievements. Pure functions over the state object from state.js
// (no DOM, no storage). main.js decides when to save and what to celebrate.
//
//   levelInfo(xp)                      -> { level, title, minXp, nextXp, xpInLevel, xpForLevel }
//   getStats(state, { lessonsTotal })  -> stats object for the top bar / profile (shape in docs/ARCHITECTURE.md)
//   getAchievements(state)             -> [{ id, title, description, icon, rarity, hint, unlockedAt: ISO | null }]
//   snippetsSaved(state, count, now?)  -> [achievement]  ("Tinkerer": 5 Playground snippets; mutates, does not save)
//   completeLesson(state, lesson, ctx) -> { xpGained, levelUp?, newAchievements[] }   (mutates state, does not save)
//   updateStreak(state, now?)          -> the streak object (mutated)
//   consultOracle(state, now?)         -> [achievement]  ("Consulted the Oracle", first answer; mutates, does not save)
//   practiceStatus(state, now?)        -> { sessionsToday, sessionsLeft, totalSessions }   (practice mode)
//   awardPracticeItem(state, now?)     -> { xpGained, levelUp? }          (3 XP for one correct practice item; mutates)
//   finishPracticeSession(state, now?) -> { newAchievements, streak, ... }  (counts the session; mutates, does not save)
import { localDay, previousDay } from './state.js';

/* ----------------------------------------------------------------- levels */

// Level n starts at 50 * n * (n - 1) XP: 0, 100, 300, 600, 1000, 1500, 2100 ...
// The first chapter (about 100 XP) already gets you to level 2, Python Basics as a whole to level 7 or 8.
const TITLES = [
  'Novice Scripter', 'Apprentice Coder', 'Rune Reader', 'Loop Walker', 'Function Smith', 'Class Knight',
  'Module Mage', 'Code Warlock', 'Master of Modules', 'Archmage of Python', 'Grand Sorcerer of Syntax', 'Legend of the Guild',
];
export const minXpForLevel = (level) => 50 * level * (level - 1);
export const titleForLevel = (level) => TITLES[Math.min(Math.max(level, 1), TITLES.length) - 1];
export const LADDER = TITLES.map((title, i) => ({ level: i + 1, title, minXp: minXpForLevel(i + 1) }));

export function levelForXp(xp) {
  let level = 1;
  while (minXpForLevel(level + 1) <= xp) level++;
  return level;
}

export function levelInfo(xp) {
  xp = Math.max(0, Math.round(xp || 0));
  const level = levelForXp(xp);
  const minXp = minXpForLevel(level);
  const nextXp = minXpForLevel(level + 1);
  return { level, title: titleForLevel(level), minXp, nextXp, xpInLevel: xp - minXp, xpForLevel: nextXp - minXp };
}

/* ----------------------------------------------------------------- streak */

/** Current streak as the learner should see it: it only counts if the last active day is today or yesterday. */
export function effectiveStreak(state, now = new Date()) {
  const { current = 0, best = 0, lastDay = null } = state.streak || {};
  const today = localDay(now);
  const alive = lastDay === today || (lastDay !== null && lastDay === previousDay(today));
  return { current: alive ? current : 0, best: Math.max(best, current), activeToday: lastDay === today };
}

/** Call when a lesson is completed. Same day: unchanged. Next day: +1. Missed a day: restart at 1. */
export function updateStreak(state, now = new Date()) {
  const s = state.streak;
  const today = localDay(now);
  if (s.lastDay === today) return s;
  s.current = s.lastDay && s.lastDay === previousDay(today) ? s.current + 1 : 1;
  s.best = Math.max(s.best || 0, s.current);
  s.lastDay = today;
  return s;
}

/* ----------------------------------------------------------- achievements */

export const RARITIES = ['common', 'rare', 'epic', 'legendary'];   // low to high; the profile groups by these

// Every achievement: { id, icon, title, description, hint, rarity, when, test(ctx) }.
//   hint  = what the learner sees while it is still locked
//   when  = the moment its test is evaluated, so a test never runs with data that does not belong to that moment:
//     'lesson'     right after a lesson was really completed (ctx has lesson, entry, mode, now, chapterDone, courseDone, courses, ...)
//     'state'      after a lesson AND after a practice session; the test only reads ctx.state (XP, level)
//     'practice'   when a practice session is finished (ctx.practice = true)
//     'oracle'     on the first Oracle answer (ctx.oracle = true)
//     'playground' after a Playground save (ctx.snippets = how many snippets exist)
// ctx.courses = { [courseId]: { chapterCount?, chapters: [{ id, keys: [lessonKey], quizKeys: [lessonKey] }] } } is built by main.js from the
// loaded course.json files (never hard-coded lesson lists). A course or chapter that is not in it can never count as finished.
const PROJECTS = [
  { chapter: '01-text-adventure', slug: 'text-adventure', icon: '🕯️', title: 'Crypt Delver', name: 'The Lost Crypt' },
  { chapter: '02-bank-tracker', slug: 'bank-tracker', icon: '💰', title: 'Master of Coin', name: 'the Bank & Budget Tracker' },
  { chapter: '03-secret-codes', slug: 'secret-codes', icon: '🗝️', title: 'Cipher Keeper', name: 'Secret Codes & Passwords' },
  { chapter: '04-sudoku', slug: 'sudoku', icon: '🧩', title: 'Grid Master', name: 'the Sudoku Solver' },
  { chapter: '05-dungeon', slug: 'dungeon', icon: '🏰', title: 'Dungeon Architect', name: 'the Dungeon Map Generator' },
  { chapter: '06-game-of-life', slug: 'game-of-life', icon: '🧬', title: 'Spark of Life', name: 'Game of Life & Image Filters' },
];

const allDone = (state, keys) => Array.isArray(keys) && keys.length > 0 && keys.every((k) => state.lessons[k] && state.lessons[k].done);
const countDone = (state) => Object.values(state.lessons || {}).filter((l) => l && l.done).length;
const courseOf = (c, id) => (c.courses && c.courses[id]) || null;
/** Every lesson of the course is done. A course whose course.json lists fewer chapters than its catalog entry (still being written) never counts. */
function courseFinished(c, id) {
  const course = courseOf(c, id);
  if (!course || !Array.isArray(course.chapters) || !course.chapters.length) return false;
  if (course.chapterCount && course.chapters.length < course.chapterCount) return false;
  return allDone(c.state, course.chapters.flatMap((ch) => ch.keys));
}
function chapterFinished(c, courseId, chapterId) {
  const course = courseOf(c, courseId);
  const ch = course && (course.chapters || []).find((x) => x.id === chapterId);
  return !!ch && allDone(c.state, ch.keys);
}
/** Local calendar days (YYYY-MM-DD) on which a lesson was completed, read from the saved completion times. */
function completionDays(state) {
  const days = new Set();
  for (const l of Object.values(state.lessons || {})) {
    if (!l || !l.done || typeof l.completedAt !== 'string') continue;
    const d = new Date(l.completedAt);
    if (!Number.isNaN(d.getTime())) days.add(localDay(d));
  }
  return days;
}
/** A Saturday and the Sunday right after it both have a completed lesson. */
function hasWeekendPair(state) {
  const days = completionDays(state);
  for (const day of days) {
    const [y, m, d] = day.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    if (date.getDay() === 6 && days.has(localDay(new Date(y, m - 1, d + 1)))) return true;
  }
  return false;
}
const keyParts = (key) => String(key || '').split('/');

// test(ctx) runs after a completion. ctx = { state, lesson, entry, mode, now, hinted, peeked, chapterDone, courseDone, courses }
export const ACHIEVEMENTS = [
  { id: 'first-lesson', icon: '👣', title: 'First Steps', description: 'Complete your first lesson.', hint: 'Finish any lesson.', rarity: 'common', when: 'lesson', test: () => true },
  { id: 'first-boss', icon: '💀', title: 'Boss Slayer', description: 'Defeat your first chapter boss.', hint: 'Beat the boss at the end of a chapter.', rarity: 'common', when: 'lesson', test: (c) => !!c.lesson.boss },
  { id: 'streak-3', icon: '🔥', title: 'On a Roll', description: 'Learn on 3 days in a row.', hint: 'Come back three days in a row.', rarity: 'common', when: 'lesson', test: (c) => c.state.streak.current >= 3 },
  { id: 'streak-7', icon: '🌋', title: 'Week of Fire', description: 'Keep a 7-day streak.', hint: 'Keep the flame alive for a whole week.', rarity: 'rare', when: 'lesson', test: (c) => c.state.streak.current >= 7 },
  { id: 'streak-30', icon: '☄️', title: 'Unbreakable', description: 'Keep a 30-day streak.', hint: 'A full month without missing a day.', rarity: 'legendary', when: 'lesson', test: (c) => c.state.streak.current >= 30 },
  { id: 'first-chapter', icon: '🗺️', title: 'Region Cleared', description: 'Finish every lesson of a chapter.', hint: 'Complete all lessons of one chapter.', rarity: 'common', when: 'lesson', test: (c) => c.chapterDone },
  { id: 'first-course', icon: '🏆', title: 'Quest Complete', description: 'Finish a whole course.', hint: 'Complete every lesson of a course.', rarity: 'rare', when: 'lesson', test: (c) => c.courseDone },
  { id: 'xp-100', icon: '✨', title: 'Spark', description: 'Earn 100 XP.', hint: 'Gather 100 XP.', rarity: 'common', when: 'state', test: (c) => c.state.xp >= 100 },
  { id: 'xp-1000', icon: '🌟', title: 'Thousand Suns', description: 'Earn 1000 XP.', hint: 'Gather 1000 XP.', rarity: 'rare', when: 'state', test: (c) => c.state.xp >= 1000 },
  { id: 'no-hints', icon: '🧙', title: 'No hints needed', description: 'Defeat a boss without hints or the solution.', hint: 'Beat a boss without opening a hint or the solution.', rarity: 'rare', when: 'lesson', test: (c) => !!c.lesson.boss && !c.hinted && !c.peeked },
  { id: 'first-error-fixed', icon: '🐛', title: 'Bug Squasher', description: 'Pass a coding lesson after your code crashed.', hint: 'Fix a crash and pass the lesson.', rarity: 'common', when: 'lesson', test: (c) => c.lesson.type === 'code' && !!c.entry.errored },
  { id: 'night-owl', icon: '🦉', title: 'Night Owl', description: 'Complete a lesson between midnight and 5 am.', hint: 'Learn in the small hours of the night.', rarity: 'rare', when: 'lesson', test: (c) => c.now.getHours() < 5 },
  { id: 'sharpened-blade', icon: '⚔️', title: 'Sharpened Blade', description: 'Finish a practice session.', hint: 'Finish one daily practice session.', rarity: 'common', when: 'practice', test: (c) => !!c.practice },
  { id: 'oracle', icon: '🔮', title: 'Consulted the Oracle', description: 'Get your first answer from the Oracle.', hint: 'Ask the Oracle for advice.', rarity: 'common', when: 'oracle', test: (c) => !!c.oracle },
  { id: 'pc-server', icon: '🖥️', title: 'Power User', description: 'Complete a coding lesson with the PC server.', hint: 'Run a coding lesson on the PyQuest PC server.', rarity: 'common', when: 'lesson', test: (c) => c.mode === 'server' && c.lesson.type === 'code' },

  // lessons done
  { id: 'lessons-10', icon: '📘', title: 'Apprentice Scribe', description: 'Complete 10 lessons.', hint: 'Complete 10 lessons in total.', rarity: 'common', when: 'lesson', test: (c) => countDone(c.state) >= 10 },
  { id: 'lessons-50', icon: '📚', title: 'Keeper of Scrolls', description: 'Complete 50 lessons.', hint: 'Complete 50 lessons in total.', rarity: 'rare', when: 'lesson', test: (c) => countDone(c.state) >= 50 },
  { id: 'lessons-100', icon: '🏛️', title: 'Grand Archivist', description: 'Complete 100 lessons.', hint: 'Complete 100 lessons in total.', rarity: 'epic', when: 'lesson', test: (c) => countDone(c.state) >= 100 },

  // levels
  { id: 'level-5', icon: '🛡️', title: 'Seasoned Adventurer', description: 'Reach level 5.', hint: 'Reach level 5.', rarity: 'rare', when: 'state', test: (c) => levelInfo(c.state.xp).level >= 5 },
  { id: 'level-10', icon: '👑', title: 'Archmage Ascendant', description: 'Reach level 10.', hint: 'Reach level 10.', rarity: 'epic', when: 'state', test: (c) => levelInfo(c.state.xp).level >= 10 },

  // courses and projects
  { id: 'numpy-complete', icon: '🧮', title: 'Array Alchemist', description: 'Finish every lesson of the NumPy course.', hint: 'Complete the whole NumPy course.', rarity: 'epic', when: 'lesson', test: (c) => courseFinished(c, 'numpy') },
  ...PROJECTS.map((p) => ({
    id: `project-${p.slug}`, icon: p.icon, title: p.title, description: `Finish the project ${p.name}.`, hint: `Complete every milestone of ${p.name}.`,
    rarity: 'rare', when: 'lesson', chapter: p.chapter, test: (c) => chapterFinished(c, 'projects', p.chapter),
  })),
  { id: 'master-builder', icon: '🏗️', title: 'Master Builder', description: 'Finish all six projects.', hint: 'Finish every project in the Projects course.', rarity: 'legendary', when: 'lesson',
    test: (c) => PROJECTS.every((p) => chapterFinished(c, 'projects', p.chapter)) },

  // behaviour
  { id: 'comeback', icon: '💪', title: 'Comeback', description: 'Pass a lesson after 3 or more failed submits.', hint: 'Fail a lesson three times, then pass it anyway.', rarity: 'rare', when: 'lesson',
    // attempts counts every Submit including the passing one, so 3 failed + the pass = 4
    test: (c) => (c.lesson.type === 'code' || c.lesson.type === 'output') && (c.entry.attempts || 0) >= 4 },
  { id: 'flawless-scholar', icon: '🎓', title: 'Flawless Scholar', description: 'Answer a chapter\'s quizzes without a single wrong answer.', hint: 'Answer every question of a chapter\'s quiz correctly on the first try.', rarity: 'epic', when: 'lesson',
    test: (c) => {
      if (c.lesson.type !== 'quiz') return false;
      const [courseId, chapterId] = keyParts(c.lesson.key);
      const course = courseOf(c, courseId);
      const ch = course && (course.chapters || []).find((x) => x.id === chapterId);
      const quizzes = (ch && ch.quizKeys) || [];
      // `flawless` is only written by completeLesson for a quiz finished without a wrong pick, so older saves never count.
      return quizzes.length > 0 && quizzes.every((k) => c.state.lessons[k] && c.state.lessons[k].done && c.state.lessons[k].flawless === true);
    } },
  { id: 'early-bird', icon: '🌅', title: 'Early Bird', description: 'Complete a lesson between 5 and 8 am.', hint: 'Learn early in the morning, before 8 am.', rarity: 'common', when: 'lesson', test: (c) => c.now.getHours() >= 5 && c.now.getHours() < 8 },
  { id: 'weekend-warrior', icon: '🏕️', title: 'Weekend Warrior', description: 'Complete lessons on both Saturday and Sunday of the same weekend.', hint: 'Learn on a Saturday and the Sunday right after it.', rarity: 'rare', when: 'lesson', test: (c) => hasWeekendPair(c.state) },
  { id: 'drill-sergeant', icon: '🥁', title: 'Drill Sergeant', description: 'Finish 5 practice sessions.', hint: 'Finish five daily practice sessions.', rarity: 'rare', when: 'practice', test: (c) => ((c.state.practice && c.state.practice.totalSessions) || 0) >= 5 },
  { id: 'tinkerer', icon: '🔧', title: 'Tinkerer', description: 'Save 5 snippets in the Playground.', hint: 'Save five snippets in the Playground.', rarity: 'common', when: 'playground', test: (c) => (c.snippets || 0) >= 5 },
];

const brief = (a, at) => ({ id: a.id, title: a.title, description: a.description, icon: a.icon, rarity: a.rarity, unlockedAt: at });

export function getAchievements(state) {
  return ACHIEVEMENTS.map(({ id, title, description, icon, rarity, hint }) => ({ id, title, description, icon, rarity, hint, unlockedAt: state.achievements[id] || null }));
}

/* ------------------------------------------------------------------ stats */

/**
 * stats = { level, title, xp, xpInLevel, xpForLevel, streak:{current,best,activeToday},
 *           lessonsDone, lessonsTotal?, bossesDone, ladder:[{level,title,minXp}] }
 */
export function getStats(state, totals = {}, now = new Date()) {
  const lessons = Object.values(state.lessons || {});
  const info = levelInfo(state.xp);
  const stats = {
    level: info.level, title: info.title, xp: state.xp, xpInLevel: info.xpInLevel, xpForLevel: info.xpForLevel,
    streak: effectiveStreak(state, now),
    lessonsDone: lessons.filter((l) => l.done).length,
    bossesDone: lessons.filter((l) => l.done && l.boss).length,
    ladder: LADDER,
  };
  if (totals.lessonsTotal != null) stats.lessonsTotal = totals.lessonsTotal;
  return stats;
}

/**
 * Unlocks every not yet unlocked achievement of the given moments (`whens`) whose test passes for `c`. Returns the newly unlocked ones.
 * Achievements of other moments are never evaluated, so e.g. a practice session cannot unlock a lesson achievement.
 */
function unlockAchievements(state, c, now, whens) {
  const newAchievements = [];
  for (const a of ACHIEVEMENTS) {
    if (!whens.includes(a.when) || state.achievements[a.id]) continue;
    let ok = false;
    try { ok = !!a.test(c); } catch { ok = false; }
    if (!ok) continue;
    state.achievements[a.id] = now.toISOString();
    newAchievements.push(brief(a, state.achievements[a.id]));
  }
  return newAchievements;
}

/* --------------------------------------------------------------- practice */

export const PRACTICE = { sessionSize: 5, minLessons: 3, xpPerItem: 3, xpSessionsPerDay: 3 };

/** Practice counters for today: `sessionsLeft` is how many more sessions still give XP today. */
export function practiceStatus(state, now = new Date()) {
  const p = state.practice || {};
  const sessionsToday = p.day === localDay(now) ? (p.sessionsToday || 0) : 0;
  return { sessionsToday, sessionsLeft: Math.max(0, PRACTICE.xpSessionsPerDay - sessionsToday), totalSessions: p.totalSessions || 0 };
}

/** 3 XP for one correctly answered practice item (the caller checks the daily cap and the solution reveal). */
export function awardPracticeItem(state, now = new Date()) {
  const before = levelInfo(state.xp);
  state.xp += PRACTICE.xpPerItem;
  const after = levelInfo(state.xp);
  const out = { xpGained: PRACTICE.xpPerItem };
  if (after.level > before.level) out.levelUp = { level: after.level, title: after.title, previousTitle: before.title };
  return out;
}

/** A finished practice session: counts for the daily cap and the streak, may unlock "Sharpened Blade". */
export function finishPracticeSession(state, now = new Date()) {
  const today = localDay(now);
  const p = state.practice || (state.practice = { day: null, sessionsToday: 0, totalSessions: 0 });
  p.sessionsToday = p.day === today ? (p.sessionsToday || 0) + 1 : 1;
  p.day = today;
  p.totalSessions = (p.totalSessions || 0) + 1;
  updateStreak(state, now);
  // Only practice and state-only achievements: the lesson tests (e.g. "First Steps") belong to lesson completions and must not fire here.
  const newAchievements = unlockAchievements(state, { state, now, practice: true }, now, ['practice', 'state']);
  return { newAchievements, streak: effectiveStreak(state, now), ...practiceStatus(state, now) };
}

/* ----------------------------------------------------------------- oracle */

/** The first successful Oracle answer unlocks "Consulted the Oracle". Returns [achievement] (empty when already unlocked); mutates, does not save. */
export function consultOracle(state, now = new Date()) {
  return unlockAchievements(state, { state, now, oracle: true }, now, ['oracle']);   // only this one: the other tests (e.g. "First Steps") must not fire here
}

/* ------------------------------------------------------------- playground */

/** The Playground saved a snippet and now holds `count` of them: 5 unlock "Tinkerer". Returns [achievement]; mutates, does not save. */
export function snippetsSaved(state, count, now = new Date()) {
  const n = Math.floor(Number(count));
  if (!Number.isFinite(n) || n < 1) return [];
  return unlockAchievements(state, { state, now, snippets: n }, now, ['playground']);
}

/* ------------------------------------------------------------- completion */

/** XP for finishing a lesson: full, or half (min 1) if the solution was revealed first. */
export function xpFor(lesson, { usedSolution = false } = {}) {
  const base = Math.max(0, Math.round(lesson.xp || 0));
  return usedSolution && base > 0 ? Math.max(1, Math.floor(base / 2)) : base;
}

/**
 * Marks a lesson as done, awards XP, updates streak and achievements. Mutates `state`; the caller saves.
 * ctx = {
 *   usedHints, usedSolution,        // help used before completing (this visit; earlier use is read from the saved entry)
 *   mode: 'server' | 'pyodide',
 *   chapterKeys?, courseKeys?,      // lesson keys of this lesson's chapter / (full) course, to detect "finished it all"
 *   courses?,                       // { [courseId]: { chapterCount?, chapters: [{id, keys, quizKeys}] } } from the loaded course.json files
 *   now?: Date,
 * }
 * Completing a lesson again gives 0 XP and changes nothing.
 * Returns { xpGained, levelUp?: { level, title, previousTitle }, newAchievements: [{id,title,description,icon,unlockedAt}] }
 */
export function completeLesson(state, lesson, ctx = {}) {
  const now = ctx.now || new Date();
  const existing = state.lessons[lesson.key];
  if (existing && existing.done) return { xpGained: 0, newAchievements: [] };

  const entry = existing || { done: false, attempts: 0, xp: 0 };
  if (ctx.usedHints) entry.hinted = true;
  if (ctx.usedSolution) entry.peeked = true;
  if (lesson.boss) entry.boss = true;
  // A quiz finished without a single wrong pick (state.markQuizMiss) is "flawless"; only counts from now on.
  if (lesson.type === 'quiz' && !entry.quizMiss) entry.flawless = true;
  const xpGained = xpFor(lesson, { usedSolution: !!entry.peeked });
  const before = levelInfo(state.xp);
  entry.done = true;
  entry.completedAt = now.toISOString();
  entry.xp = xpGained;
  state.lessons[lesson.key] = entry;
  state.xp += xpGained;
  updateStreak(state, now);

  const c = {
    state, lesson, entry, now, mode: ctx.mode, courses: ctx.courses || {},
    hinted: !!entry.hinted, peeked: !!entry.peeked,
    chapterDone: allDone(state, ctx.chapterKeys), courseDone: allDone(state, ctx.courseKeys),
  };
  const newAchievements = unlockAchievements(state, c, now, ['lesson', 'state']);

  const after = levelInfo(state.xp);
  const result = { xpGained, newAchievements };
  if (after.level > before.level) result.levelUp = { level: after.level, title: after.title, previousTitle: before.title };
  return result;
}
