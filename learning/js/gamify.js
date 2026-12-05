// Game rules: XP -> level, titles, daily streak, achievements. Pure functions over the state object from state.js
// (no DOM, no storage). main.js decides when to save and what to celebrate.
//
//   levelInfo(xp)                      -> { level, title, minXp, nextXp, xpInLevel, xpForLevel }
//   getStats(state, { lessonsTotal })  -> stats object for the top bar / profile (shape in docs/ARCHITECTURE.md)
//   getAchievements(state)             -> [{ id, title, description, icon, unlockedAt: ISO | null }]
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

// test(ctx) runs after a completion. ctx = { state, lesson, entry, mode, now, hinted, peeked, chapterDone, courseDone }
export const ACHIEVEMENTS = [
  { id: 'first-lesson', icon: '👣', title: 'First Steps', description: 'Complete your first lesson.', test: () => true },
  { id: 'first-boss', icon: '💀', title: 'Boss Slayer', description: 'Defeat your first chapter boss.', test: (c) => !!c.lesson.boss },
  { id: 'streak-3', icon: '🔥', title: 'On a Roll', description: 'Learn on 3 days in a row.', test: (c) => c.state.streak.current >= 3 },
  { id: 'streak-7', icon: '🌋', title: 'Week of Fire', description: 'Keep a 7-day streak.', test: (c) => c.state.streak.current >= 7 },
  { id: 'streak-30', icon: '☄️', title: 'Unbreakable', description: 'Keep a 30-day streak.', test: (c) => c.state.streak.current >= 30 },
  { id: 'first-chapter', icon: '🗺️', title: 'Region Cleared', description: 'Finish every lesson of a chapter.', test: (c) => c.chapterDone },
  { id: 'first-course', icon: '🏆', title: 'Quest Complete', description: 'Finish a whole course.', test: (c) => c.courseDone },
  { id: 'xp-100', icon: '✨', title: 'Spark', description: 'Earn 100 XP.', test: (c) => c.state.xp >= 100 },
  { id: 'xp-1000', icon: '🌟', title: 'Thousand Suns', description: 'Earn 1000 XP.', test: (c) => c.state.xp >= 1000 },
  { id: 'no-hints', icon: '🧙', title: 'No hints needed', description: 'Defeat a boss without hints or the solution.', test: (c) => !!c.lesson.boss && !c.hinted && !c.peeked },
  { id: 'first-error-fixed', icon: '🐛', title: 'Bug Squasher', description: 'Pass a coding lesson after your code crashed.', test: (c) => c.lesson.type === 'code' && !!c.entry.errored },
  { id: 'night-owl', icon: '🦉', title: 'Night Owl', description: 'Complete a lesson between midnight and 5 am.', test: (c) => c.now.getHours() < 5 },
  { id: 'sharpened-blade', icon: '⚔️', title: 'Sharpened Blade', description: 'Finish a practice session.', test: (c) => !!c.practice },
  { id: 'oracle', icon: '🔮', title: 'Consulted the Oracle', description: 'Get your first answer from the Oracle.', test: (c) => !!c.oracle },
  { id: 'pc-server', icon: '🖥️', title: 'Power User', description: 'Complete a coding lesson with the PC server.', test: (c) => c.mode === 'server' && c.lesson.type === 'code' },
];

export function getAchievements(state) {
  return ACHIEVEMENTS.map(({ id, title, description, icon }) => ({ id, title, description, icon, unlockedAt: state.achievements[id] || null }));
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

/** Unlocks every not yet unlocked achievement whose test passes for `c`. Returns the newly unlocked ones. */
function unlockAchievements(state, c, now) {
  const newAchievements = [];
  for (const a of ACHIEVEMENTS) {
    if (state.achievements[a.id]) continue;
    let ok = false;
    try { ok = !!a.test(c); } catch { ok = false; }
    if (!ok) continue;
    state.achievements[a.id] = now.toISOString();
    newAchievements.push({ id: a.id, title: a.title, description: a.description, icon: a.icon, unlockedAt: state.achievements[a.id] });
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
  // Only this one: the other tests (e.g. "First Steps") belong to lesson completions and must not fire here.
  const newAchievements = [];
  const a = ACHIEVEMENTS.find((x) => x.id === 'sharpened-blade');
  if (a && !state.achievements[a.id]) {
    state.achievements[a.id] = now.toISOString();
    newAchievements.push({ id: a.id, title: a.title, description: a.description, icon: a.icon, unlockedAt: state.achievements[a.id] });
  }
  return { newAchievements, streak: effectiveStreak(state, now), ...practiceStatus(state, now) };
}

/* ----------------------------------------------------------------- oracle */

/** The first successful Oracle answer unlocks "Consulted the Oracle". Returns [achievement] (empty when already unlocked); mutates, does not save. */
export function consultOracle(state, now = new Date()) {
  const a = ACHIEVEMENTS.find((x) => x.id === 'oracle');
  if (!a || state.achievements[a.id]) return [];
  state.achievements[a.id] = now.toISOString();   // only this one: the other tests (e.g. "First Steps") must not fire here
  return [{ id: a.id, title: a.title, description: a.description, icon: a.icon, unlockedAt: state.achievements[a.id] }];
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
  const xpGained = xpFor(lesson, { usedSolution: !!entry.peeked });
  const before = levelInfo(state.xp);
  entry.done = true;
  entry.completedAt = now.toISOString();
  entry.xp = xpGained;
  state.lessons[lesson.key] = entry;
  state.xp += xpGained;
  updateStreak(state, now);

  const allDone = (keys) => Array.isArray(keys) && keys.length > 0 && keys.every((k) => state.lessons[k] && state.lessons[k].done);
  const c = {
    state, lesson, entry, now, mode: ctx.mode,
    hinted: !!entry.hinted, peeked: !!entry.peeked,
    chapterDone: allDone(ctx.chapterKeys), courseDone: allDone(ctx.courseKeys),
  };
  const newAchievements = unlockAchievements(state, c, now);

  const after = levelInfo(state.xp);
  const result = { xpGained, newAchievements };
  if (after.level > before.level) result.levelUp = { level: after.level, title: after.title, previousTitle: before.title };
  return result;
}
