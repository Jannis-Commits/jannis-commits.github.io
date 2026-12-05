// Practice mode logic (no DOM): which lessons are eligible, how a session of 5 is drawn, and the in-progress
// session (kept in sessionStorage so a reload in the middle of a session is fine).
//
//   practicePool(courses, state, canRun)     -> [{ key, title, type, boss, courseId, completedAt }]
//   pickSession(pool, { size?, now?, rng? }) -> [poolEntry]   weighted random draw without replacement
//   newSession(entries, { xpEligible, day })  -> session
//   loadSession() / saveSession(s) / clearSession()
//
// session = { id, day, items:[{ key, title, type, boss, status: 'pending' | 'earned' | 'missed' }], xpEligible, xpTotal,
//             phase: 'playing' | 'done', result?: {...} }
// Only the counters `state.practice = { day, sessionsToday, totalSessions }` are saved with the progress
// (state.js); the session itself is never exported.
import { PRACTICE } from './gamify.js';

export const SESSION_STORAGE_KEY = 'pyquest-practice-session';
const TYPES = new Set(['code', 'output', 'quiz']);
const DAY_MS = 24 * 3600 * 1000;

/** Finished lessons of a type that can be replayed (code, output, quiz) and that this runtime can run. */
export function practicePool(courses, state, canRun = () => true) {
  const pool = [];
  for (const course of courses) {
    for (const ch of course.chapters || []) {
      for (const l of ch.lessons || []) {
        const entry = state.lessons[l.key];
        if (!entry || !entry.done || !TYPES.has(l.type) || !canRun(l)) continue;
        pool.push({ key: l.key, title: l.title, type: l.type, boss: !!l.boss, courseId: course.id, completedAt: entry.completedAt || null });
      }
    }
  }
  return pool;
}

/** Older lessons and boss lessons are more likely to be drawn. */
export function lessonWeight(item, now = new Date()) {
  const done = item.completedAt ? Date.parse(item.completedAt) : NaN;
  const ageDays = Number.isFinite(done) ? Math.max(0, (now.getTime() - done) / DAY_MS) : 30;
  return (1 + Math.min(ageDays, 60) / 10) * (item.boss ? 2 : 1);
}

/** Weighted draw of up to `size` distinct lessons. */
export function pickSession(pool, { size = PRACTICE.sessionSize, now = new Date(), rng = Math.random } = {}) {
  const left = pool.map((p) => ({ p, w: lessonWeight(p, now) }));
  const picked = [];
  while (picked.length < size && left.length) {
    const total = left.reduce((a, b) => a + b.w, 0);
    let r = rng() * total;
    let i = 0;
    for (; i < left.length - 1; i++) { r -= left[i].w; if (r < 0) break; }
    picked.push(left[i].p);
    left.splice(i, 1);
  }
  return picked;
}

export function newSession(entries, { xpEligible = true, day = '' } = {}) {
  return {
    id: Math.random().toString(36).slice(2, 10),
    day,
    items: entries.map((e) => ({ key: e.key, title: e.title, type: e.type, boss: !!e.boss, status: 'pending' })),
    xpEligible: !!xpEligible,
    xpTotal: 0,
    phase: 'playing',
  };
}

/* ---------------------------------------------------------- sessionStorage */

let memory = null;   // fallback when sessionStorage is unavailable

export function loadSession() {
  let s = null;
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    s = raw ? JSON.parse(raw) : memory;
  } catch { s = memory; }
  if (!s || !Array.isArray(s.items) || !s.items.length || (s.phase !== 'playing' && s.phase !== 'done')) return null;
  return s;
}

export function saveSession(session) {
  memory = session;
  try { sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session)); } catch { /* memory fallback */ }
  return session;
}

export function clearSession() {
  memory = null;
  try { sessionStorage.removeItem(SESSION_STORAGE_KEY); } catch { /* ignore */ }
}

/** Index of the first item that is still pending, or -1 when all are settled. */
export const firstPending = (session) => session.items.findIndex((i) => i.status === 'pending');
