// Progress state: the one object that is saved to localStorage ("pyquest-save").
//
//   getState()                  -> the live state object (never null; a fresh one is created on first use)
//   save() / scheduleSave()     -> write now / write after a short debounce (code drafts)
//   setDraft(key, code), getDraft(key)
//   markAttempt(key, {errored}) -> counts a Submit; remembers that the learner hit an error on this lesson
//   markQuizMiss(key)          -> the learner picked a wrong quiz answer here (a quiz without any is "flawless")
//   markError(key)             -> remember that the code crashed here ("first error fixed")
//   markHint(key), markSolution(key) -> remember that help was used (counts for "No hints needed")
//   isDone(key), progressMap()  -> { [key]: { done } } for the quest map
//   setSettings(s)
//   reloadFromStorage()         -> re-read the save after another tab changed it (keeps drafts typed here)
//   exportCode() / importCode(text) / resetState()
//   localDay(date?)             -> "YYYY-MM-DD" in the LOCAL calendar (used for the streak)
//   practiceToday(now?)         -> { sessionsToday, totalSessions }   (practice mode counters; sessionsToday is 0 on a new day)
//
// Shape (docs/ARCHITECTURE.md, "Progress state"):
//   { version, createdAt, xp, streak:{current,best,lastDay}, lessons:{key:{done,completedAt,attempts,xp,...}},
//     code:{key:src}, achievements:{id:ISO}, settings:{fontSize,sound,volume}, practice:{day,sessionsToday,totalSessions} }
// SAVE_VERSION + MIGRATIONS follow the same pattern as TechGame/js/state.js.

export const SAVE_KEY = 'pyquest-save';
export const SAVE_VERSION = 2;
export const EXPORT_PREFIX = 'PYQ1:';

// Migrations: key = target version, applied in order on load/import.
const MIGRATIONS = {
  // 2: practice mode counters (docs/ARCHITECTURE.md, "Practice mode")
  2: (s) => { if (!s.practice) s.practice = { day: null, sessionsToday: 0, totalSessions: 0 }; },
};

const DEFAULT_SETTINGS = { fontSize: 15, sound: false, volume: 0.6 };   // sound is OFF by default; volume 0..1 (js/sound.js)

export function newState() {
  return {
    version: SAVE_VERSION,
    createdAt: new Date().toISOString(),
    xp: 0,
    streak: { current: 0, best: 0, lastDay: null },
    lessons: {},
    code: {},
    achievements: {},
    settings: { ...DEFAULT_SETTINGS },
    practice: { day: null, sessionsToday: 0, totalSessions: 0 },
  };
}

/* ------------------------------------------------------------------ dates */

const pad = (n) => String(n).padStart(2, '0');
/** Local calendar day as "YYYY-MM-DD". */
export function localDay(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
/** The local day before `day` (DST safe: it counts calendar days, not 24h blocks). */
export function previousDay(day) {
  const [y, m, d] = day.split('-').map(Number);
  return localDay(new Date(y, m - 1, d - 1));
}

/* ------------------------------------------------------------- validation */

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const num = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

function migrate(raw) {
  if (!isObj(raw)) throw new Error('That is not a PyQuest save.');
  const from = Math.max(1, Math.floor(num(raw.version, 1)));
  if (from > SAVE_VERSION) throw new Error('This save comes from a newer version of PyQuest. Please reload the page to update.');
  for (let v = from + 1; v <= SAVE_VERSION; v++) if (MIGRATIONS[v]) MIGRATIONS[v](raw);
  raw.version = SAVE_VERSION;
  return raw;
}

/** Turns untrusted data into a clean state object (or throws). Keeps unknown per-lesson flags we wrote ourselves. */
function sanitize(raw) {
  if (!isObj(raw)) throw new Error('That is not a PyQuest save.');
  if (!isObj(raw.lessons) && raw.lessons !== undefined) throw new Error('The save has no lesson data.');
  if (raw.xp !== undefined && typeof raw.xp !== 'number') throw new Error('The save is damaged (XP is not a number).');
  const s = newState();
  s.createdAt = typeof raw.createdAt === 'string' ? raw.createdAt : s.createdAt;
  s.xp = Math.max(0, Math.round(num(raw.xp)));
  if (isObj(raw.streak)) {
    s.streak = {
      current: Math.max(0, Math.floor(num(raw.streak.current))),
      best: Math.max(0, Math.floor(num(raw.streak.best))),
      lastDay: typeof raw.streak.lastDay === 'string' && DAY_RE.test(raw.streak.lastDay) ? raw.streak.lastDay : null,
    };
    s.streak.best = Math.max(s.streak.best, s.streak.current);
  }
  for (const [key, v] of Object.entries(raw.lessons || {})) {
    if (!isObj(v) || !/^[^/]+\/[^/]+\/[^/]+$/.test(key)) continue;
    const entry = { done: v.done === true, attempts: Math.max(0, Math.floor(num(v.attempts))), xp: Math.max(0, Math.round(num(v.xp))) };
    if (typeof v.completedAt === 'string') entry.completedAt = v.completedAt;
    for (const flag of ['boss', 'hinted', 'peeked', 'errored', 'quizMiss', 'flawless']) if (v[flag] === true) entry[flag] = true;
    s.lessons[key] = entry;
  }
  for (const [key, v] of Object.entries(isObj(raw.code) ? raw.code : {})) if (typeof v === 'string') s.code[key] = v;
  for (const [id, v] of Object.entries(isObj(raw.achievements) ? raw.achievements : {})) if (typeof v === 'string') s.achievements[id] = v;
  if (isObj(raw.settings)) {
    const fs = num(raw.settings.fontSize, DEFAULT_SETTINGS.fontSize);
    const vol = num(raw.settings.volume, DEFAULT_SETTINGS.volume);   // older saves have no volume: the default is enough, no migration
    s.settings = { fontSize: Math.min(28, Math.max(10, Math.round(fs))), sound: raw.settings.sound === true, volume: Math.min(1, Math.max(0, Math.round(vol * 100) / 100)) };
  }
  if (isObj(raw.practice)) {
    s.practice = {
      day: typeof raw.practice.day === 'string' && DAY_RE.test(raw.practice.day) ? raw.practice.day : null,
      sessionsToday: Math.max(0, Math.floor(num(raw.practice.sessionsToday))),
      totalSessions: Math.max(0, Math.floor(num(raw.practice.totalSessions))),
    };
  }
  return s;
}

/* ---------------------------------------------------------------- storage */

let state = null;
let storageOk = true;
let timer = null;
const dirtyDrafts = new Set();   // draft keys typed here that are not saved yet (they win over another tab's copy)

function readStorage() {
  try { return localStorage.getItem(SAVE_KEY); } catch { storageOk = false; return null; }
}

export function getState() {
  if (state) return state;
  const text = readStorage();
  if (text) {
    try { state = sanitize(migrate(JSON.parse(text))); } catch (e) { console.warn('[PyQuest] saved progress is unreadable, starting fresh', e); state = null; }
    if (!state) {
      // Keep a copy of the damaged save so nothing is lost silently.
      try { localStorage.setItem(SAVE_KEY + '-broken', text); } catch { /* ignore */ }
    }
  }
  if (!state) state = newState();
  return state;
}

export function save() {
  clearTimeout(timer);
  timer = null;
  dirtyDrafts.clear();
  if (!state) return true;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    storageOk = true;
    return true;
  } catch (e) {
    storageOk = false;
    return false;
  }
}
/**
 * Another tab saved: re-read the save and update the live state object IN PLACE (references stay valid).
 * Drafts typed here that are not saved yet are kept. Never writes to storage by itself.
 */
export function reloadFromStorage() {
  const live = getState();
  const text = readStorage();
  let fresh = null;
  if (text) { try { fresh = sanitize(migrate(JSON.parse(text))); } catch (e) { console.warn('[PyQuest] the other tab saved something unreadable, keeping this tab\'s progress', e); return live; } }
  if (!fresh) fresh = newState();
  for (const key of dirtyDrafts) if (typeof live.code[key] === 'string') fresh.code[key] = live.code[key];
  for (const k of Object.keys(live)) delete live[k];
  Object.assign(live, fresh);
  return live;
}

export const isStorageWorking = () => storageOk;

export function scheduleSave(ms = 500) {
  clearTimeout(timer);
  timer = setTimeout(save, ms);
}

// Never lose a pending draft when the tab goes away.
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => { if (timer) save(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && timer) save(); });
}

/* ------------------------------------------------------------- operations */

export function getDraft(key) {
  const v = getState().code[key];
  return typeof v === 'string' ? v : null;
}

/** Drafts are debounced; everything else saves immediately. */
export function setDraft(key, code) {
  getState().code[key] = code;
  dirtyDrafts.add(key);
  scheduleSave();
}

export function lessonEntry(key, create = false) {
  const s = getState();
  if (!s.lessons[key] && create) s.lessons[key] = { done: false, attempts: 0, xp: 0 };
  return s.lessons[key] || null;
}

export const isDone = (key) => !!(getState().lessons[key] && getState().lessons[key].done);

/** Counts a Submit; `errored` remembers that the learner met an error here (for the "first error fixed" achievement). */
export function markAttempt(key, { errored = false } = {}) {
  const e = lessonEntry(key, true);
  e.attempts = (e.attempts || 0) + 1;
  if (errored) e.errored = true;
  save();
}

/** The learner's code crashed on this lesson (Run or Submit). */
export function markError(key) {
  const e = lessonEntry(key, true);
  if (!e.errored) { e.errored = true; save(); }
}

/** A wrong quiz answer on this (not yet completed) lesson: it can no longer count as flawless. */
export function markQuizMiss(key) {
  const e = lessonEntry(key, true);
  if (!e.quizMiss) { e.quizMiss = true; save(); }
}

export function markHint(key) {
  const e = lessonEntry(key, true);
  if (!e.hinted) { e.hinted = true; save(); }
}

export function markSolution(key) {
  const e = lessonEntry(key, true);
  if (!e.peeked) { e.peeked = true; save(); }
}

/** { [key]: { done } } view for the quest map and progress counters. */
export function progressMap() {
  const out = {};
  for (const [k, v] of Object.entries(getState().lessons)) out[k] = { done: !!v.done };
  return out;
}

/** Practice counters as they apply today: `sessionsToday` is 0 once the stored day is not today. */
export function practiceToday(now = new Date()) {
  const p = getState().practice || {};
  return { sessionsToday: p.day === localDay(now) ? (p.sessionsToday || 0) : 0, totalSessions: p.totalSessions || 0 };
}

export function setSettings(settings) {
  const s = getState();
  s.settings = { ...s.settings, ...settings };
  save();
}

/* ---------------------------------------------------------- export/import */

function toBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
function fromBase64(b64) {
  const bin = atob(b64.replace(/-/g, '+').replace(/_/g, '/'));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

/** "PYQ1:" + base64(UTF-8 JSON of the state). Unicode safe. */
export function exportCode() {
  save();
  return EXPORT_PREFIX + toBase64(JSON.stringify(getState()));
}

/** Validates, migrates and returns a clean state without touching the current one. Throws Error(message) when invalid. */
export function parseExportCode(text) {
  let t = String(text || '').trim().replace(/\s+/g, '');
  if (!t) throw new Error('Paste a save code first.');
  if (!t.startsWith(EXPORT_PREFIX)) throw new Error('That does not look like a PyQuest save code (it should start with PYQ1:).');
  t = t.slice(EXPORT_PREFIX.length);
  let raw;
  try { raw = JSON.parse(fromBase64(t)); } catch { throw new Error('The save code is damaged or incomplete. Copy it again, including the very last character.'); }
  return sanitize(migrate(raw));
}

/** Replaces the current progress with the imported one and saves it. Throws Error(message) when invalid. */
export function importCode(text) {
  state = parseExportCode(text);
  if (!save()) throw new Error('Imported, but this browser would not store it (private mode or storage full).');
  return state;
}

export function resetState() {
  state = newState();
  save();
  return state;
}
