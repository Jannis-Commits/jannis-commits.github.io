// Playground snippet storage (no DOM, no UI).
//
// localStorage key "pyquest-playground":
//   { version: 1, snippets: [{ id, name, code, stdin, updatedAt }], currentId }
// At most MAX_SNIPPETS snippets. Snippets are NOT part of the progress export ("pyquest-save").
// The first visit seeds three starter snippets (Hello, NumPy demo, Chart).
//
// Every successful save dispatches   window 'pyquest:snippets'  with  detail: { count }   (achievements listen to it).
//
// API
//   loadPlayground() -> state                      (reads + validates + seeds; cached in memory)
//   getPlayground()  -> state
//   listSnippets() / getSnippet(id) / currentSnippet()
//   setCurrent(id)
//   createSnippet({ name?, code?, stdin? }) -> snippet | null          (null when the playground is full)
//   updateSnippet(id, { code?, stdin? })     -> snippet | null          (touches updatedAt; debounce in the caller)
//   renameSnippet(id, name) / duplicateSnippet(id) -> snippet | null / deleteSnippet(id) -> bool
//   isFull() / MAX_SNIPPETS
//   encodeShare(code) -> base64url(utf8)    decodeShare(str) -> string | null
//   shareUrl(code) -> absolute link to #/playground?code=...

export const KEY = 'pyquest-playground';
export const MAX_SNIPPETS = 20;
export const MAX_NAME = 40;
export const MAX_CODE = 200_000;   // characters; a runaway paste must not fill localStorage

export const SEEDS = [
  {
    name: 'Hello',
    stdin: 'Ada',
    code: `# Welcome to the Playground! Edit this code and press Run (Ctrl+Enter).
# The "Program input" box below the editor feeds input(), one line per call.
name = input("What is your name? ")
print(f"Hello, {name}!")

for step in range(1, 4):
    print("Casting spell number", step)
`,
  },
  {
    name: 'NumPy demo',
    stdin: '',
    code: `import numpy as np

rng = np.random.default_rng(42)
dice = rng.integers(1, 7, size=(3, 5))   # 3 players, 5 rolls each

print("Rolls:")
print(dice)
print("Total per player:", dice.sum(axis=1))
print("Average roll:", dice.mean().round(2))

# Broadcasting: add a bonus to every roll of one player
bonus = np.array([[0], [1], [2]])
print(dice + bonus)
`,
  },
  {
    name: 'Chart',
    stdin: '',
    code: `import numpy as np
import matplotlib.pyplot as plt

x = np.linspace(0, 2 * np.pi, 200)

plt.figure(figsize=(6, 3.5))
plt.plot(x, np.sin(x), label="sin(x)", color="#a183ff")
plt.plot(x, np.cos(x), label="cos(x)", color="#f6c453")
plt.title("Two waves")
plt.legend()
plt.grid(alpha=0.3)
plt.show()
`,
  },
];

/* ------------------------------------------------------------- persistence */

let state = null;
let memoryOnly = null;   // used when localStorage is unavailable (private mode, quota)

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const newId = () => 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const cleanName = (s, fallback = 'Untitled') => {
  const n = String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);
  return n || fallback;
};

function seedState() {
  const t = Date.now();
  const snippets = SEEDS.map((s, i) => ({ id: newId(), name: s.name, code: s.code, stdin: s.stdin, updatedAt: t - i }));
  return { version: 1, snippets, currentId: snippets[0].id };
}

function sanitize(raw) {
  if (!isObj(raw) || !Array.isArray(raw.snippets)) return null;
  const seen = new Set();
  const snippets = [];
  for (const s of raw.snippets) {
    if (!isObj(s) || typeof s.code !== 'string') continue;
    let id = typeof s.id === 'string' && s.id ? s.id : newId();
    if (seen.has(id)) id = newId();
    seen.add(id);
    snippets.push({
      id, name: cleanName(s.name), code: s.code.slice(0, MAX_CODE), stdin: typeof s.stdin === 'string' ? s.stdin.slice(0, 20_000) : '',
      updatedAt: Number.isFinite(Number(s.updatedAt)) ? Number(s.updatedAt) : Date.now(),
    });
    if (snippets.length >= MAX_SNIPPETS) break;
  }
  if (!snippets.length) return null;
  const currentId = snippets.some((s) => s.id === raw.currentId) ? raw.currentId : snippets[0].id;
  return { version: 1, snippets, currentId };
}

function readStored() {
  try {
    const txt = localStorage.getItem(KEY);
    if (txt === null) return { present: false, value: null };
    return { present: true, value: sanitize(JSON.parse(txt)) };
  } catch { return { present: true, value: null }; }
}

/** Reads the stored playground (or seeds it on the very first visit). Idempotent. */
export function loadPlayground({ force = false } = {}) {
  if (state && !force) return state;
  const { present, value } = readStored();
  if (value) { state = value; return state; }
  if (memoryOnly && !present) { state = memoryOnly; return state; }
  state = seedState();   // first visit, or unreadable data (an empty playground would be a dead end)
  persist();
  return state;
}

export const getPlayground = () => loadPlayground();

/** Writes the state and tells the world (achievements). Returns true when the browser accepted the write. */
export function persist() {
  const s = loadPlaygroundNoSeed();
  let ok = true;
  try { localStorage.setItem(KEY, JSON.stringify(s)); memoryOnly = null; } catch { ok = false; memoryOnly = s; }
  try { window.dispatchEvent(new CustomEvent('pyquest:snippets', { detail: { count: s.snippets.length } })); } catch { /* ignore */ }
  return ok;
}
const loadPlaygroundNoSeed = () => state || loadPlayground();

/* ------------------------------------------------------------------- query */

export const listSnippets = () => loadPlayground().snippets;
export const getSnippet = (id) => listSnippets().find((s) => s.id === id) || null;
export const isFull = () => listSnippets().length >= MAX_SNIPPETS;
export function currentSnippet() {
  const s = loadPlayground();
  return s.snippets.find((x) => x.id === s.currentId) || s.snippets[0] || null;
}

/* ---------------------------------------------------------------- mutation */

export function setCurrent(id) {
  const s = loadPlayground();
  if (!s.snippets.some((x) => x.id === id) || s.currentId === id) return false;
  s.currentId = id;
  persist();
  return true;
}

/** Unique "Untitled", "Untitled 2" ... */
function uniqueName(base) {
  const names = new Set(listSnippets().map((s) => s.name.toLowerCase()));
  if (!names.has(base.toLowerCase())) return base;
  for (let i = 2; i < 100; i++) {
    const candidate = `${base} ${i}`.slice(0, MAX_NAME);
    if (!names.has(candidate.toLowerCase())) return candidate;
  }
  return base;
}

export function createSnippet({ name, code = '', stdin = '', select = true } = {}) {
  const s = loadPlayground();
  if (s.snippets.length >= MAX_SNIPPETS) return null;
  const snip = { id: newId(), name: uniqueName(cleanName(name, 'Untitled')), code: String(code).slice(0, MAX_CODE), stdin: String(stdin), updatedAt: Date.now() };
  s.snippets.push(snip);
  if (select) s.currentId = snip.id;
  persist();
  return snip;
}

export function updateSnippet(id, patch = {}) {
  const snip = getSnippet(id);
  if (!snip) return null;
  if (typeof patch.code === 'string') snip.code = patch.code.slice(0, MAX_CODE);
  if (typeof patch.stdin === 'string') snip.stdin = patch.stdin.slice(0, 20_000);
  snip.updatedAt = Date.now();
  persist();
  return snip;
}

export function renameSnippet(id, name) {
  const snip = getSnippet(id);
  if (!snip) return null;
  const next = cleanName(name, snip.name);
  if (next === snip.name) return snip;
  snip.name = next;
  persist();
  return snip;
}

export function duplicateSnippet(id) {
  const snip = getSnippet(id);
  if (!snip || isFull()) return null;
  return createSnippet({ name: cleanName(`${snip.name} copy`).slice(0, MAX_NAME), code: snip.code, stdin: snip.stdin });
}

/** Deletes a snippet. The playground never becomes empty: deleting the last one leaves a fresh empty snippet. */
export function deleteSnippet(id) {
  const s = loadPlayground();
  const i = s.snippets.findIndex((x) => x.id === id);
  if (i < 0) return false;
  s.snippets.splice(i, 1);
  if (!s.snippets.length) s.snippets.push({ id: newId(), name: 'Untitled', code: '', stdin: '', updatedAt: Date.now() });
  if (s.currentId === id || !s.snippets.some((x) => x.id === s.currentId)) {
    s.currentId = s.snippets[Math.min(i, s.snippets.length - 1)].id;
  }
  persist();
  return true;
}

/** The snippet that was least recently edited (candidate to replace when the playground is full). */
export function oldestSnippet() {
  return [...listSnippets()].sort((a, b) => a.updatedAt - b.updatedAt)[0] || null;
}

/* ------------------------------------------------------------------- share */

/** UTF-8 text -> base64url (no padding). */
export function encodeShare(code) {
  const bytes = new TextEncoder().encode(String(code));
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** base64url -> UTF-8 text, or null when the text is not valid base64url / UTF-8. */
export function decodeShare(str) {
  try {
    let b = String(str || '').trim().replace(/-/g, '+').replace(/_/g, '/');
    if (!b) return null;
    while (b.length % 4) b += '=';
    const bin = atob(b);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes).slice(0, MAX_CODE);
  } catch { return null; }
}

/** Absolute share link. Dev switches in the query (?pyodide=...) are not part of it. */
export function shareUrl(code) {
  return `${location.origin}${location.pathname}#/playground?code=${encodeShare(code)}`;
}
