// PyQuest service worker: installable app + offline use. Plain script (not a module), no build step.
// Scope = the folder that contains this file: /learning/ on GitHub Pages, / on the PC server (http://localhost:8765).
// Registered from js/pwa.js, only in a secure context. Full description: docs/ARCHITECTURE.md, "Service worker".
//
// Caching rules (first match wins):
//   api/*                         never intercepted (PC server API, SSE streams)
//   openrouter.ai                 never intercepted (the Oracle: key + streaming)
//   Python assets (Pyodide CDN)   cache-first          cache "pyquest-python"   (pyodide.mjs/asm/wasm, stdlib, lock file, wheels)
//   courses/**/*.json, *.md       stale-while-revalidate  cache "pyquest-content"
//   app shell (precached)         cache-first          cache "pyquest-shell-<CACHE_VERSION>-<hash>"
//   everything else, same origin  network-first, falling back to the cache   cache "pyquest-runtime-<CACHE_VERSION>"
//   other cross-origin requests   passed through untouched
//
// The shell file list and its content hash are generated into js/sw-assets.js by tools/gen-sw-manifest.mjs.
// Bump CACHE_VERSION when the caching rules themselves change. Any change to a shell file already produces a new
// version through the hash.

const CACHE_VERSION = 'v1';

try { importScripts('js/sw-assets.js'); } catch (e) { /* no list: the app still works online, nothing is precached */ }
const ASSETS = self.PYQUEST_ASSETS || { hash: 'none', shell: ['./'], content: [] };

const SHELL_CACHE = `pyquest-shell-${CACHE_VERSION}-${ASSETS.hash}`;
const RUNTIME_CACHE = `pyquest-runtime-${CACHE_VERSION}`;
const CONTENT_CACHE = 'pyquest-content';    // lessons the learner has opened: kept across app updates
const PYTHON_CACHE = 'pyquest-python';      // big and immutable (the URLs carry the Pyodide version): kept across app updates
const CONFIG_CACHE = 'pyquest-config';      // tiny settings sent by the page (extra Python asset origins)
const KEEP = new Set([SHELL_CACHE, RUNTIME_CACHE, CONTENT_CACHE, PYTHON_CACHE, CONFIG_CACHE]);

const SCOPE = self.registration.scope;                       // absolute, ends with "/"
const SCOPE_PATH = new URL(SCOPE).pathname;
const SHELL_SET = new Set(ASSETS.shell.map((p) => (p === './' ? '' : p)));   // paths relative to the scope; '' = the root document
const API_PREFIX = 'api/';
const NEVER_HOSTS = /(^|\.)openrouter\.ai$/i;

// Where Python (Pyodide) is downloaded from. The page adds its own base here when it was overridden
// (?pyodide=<url> or localStorage "pyquest-pyodide-base", used for offline testing), see js/pwa.js.
const DEFAULT_PYTHON_BASES = ['https://cdn.jsdelivr.net/pyodide/'];
let pythonBases = [...DEFAULT_PYTHON_BASES];
const CONFIG_URL = new URL('__pyquest-config.json', SCOPE).href;
const configReady = (async () => {
  try {
    const cache = await caches.open(CONFIG_CACHE);
    const hit = await cache.match(CONFIG_URL);
    if (hit) addBases((await hit.json()).pythonBases);
  } catch { /* ignore */ }
})();

function addBases(list) {
  let changed = false;
  for (const b of Array.isArray(list) ? list : []) {
    let u;
    try { u = new URL(String(b)); } catch { continue; }
    if (u.protocol !== 'https:' && u.protocol !== 'http:') continue;
    if (u.origin === self.location.origin) continue;          // same-origin files are handled by the shell / network-first rules
    const base = u.href.replace(/\/?$/, '/');
    if (!pythonBases.includes(base) && pythonBases.length < 8) { pythonBases.push(base); changed = true; }
  }
  return changed;
}

/* ----------------------------------------------------------- lifecycle */

self.addEventListener('install', (event) => {
  // Do NOT skipWaiting here: an updated worker waits until the learner taps "Reload" in the update toast (SKIP_WAITING).
  // The very first install has no previous worker, so it activates at once.
  event.waitUntil((async () => {
    const shell = await caches.open(SHELL_CACHE);
    await Promise.all(ASSETS.shell.map(async (rel) => {
      const url = new URL(rel, SCOPE).href;
      const res = await fetch(new Request(url, { cache: 'reload' }));   // bypass the HTTP cache: one consistent snapshot
      if (!res.ok) throw new Error(`precache failed: ${rel} (HTTP ${res.status})`);   // any miss fails the install: the old version stays
      await shell.put(url, res);
    }));
    const content = await caches.open(CONTENT_CACHE);
    await Promise.all((ASSETS.content || []).map(async (rel) => {
      try {
        const url = new URL(rel, SCOPE).href;
        const res = await fetch(new Request(url, { cache: 'reload' }));
        if (res.ok) await content.put(url, res);
      } catch { /* best effort */ }
    }));
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith('pyquest-') && !KEEP.has(name)) await caches.delete(name);   // old shell / runtime versions
    }
    await self.clients.claim();   // control the open page at once (the Pyodide worker's requests need it on the first visit)
  })());
});

self.addEventListener('message', (event) => {
  const msg = event.data || {};
  if (msg.type === 'SKIP_WAITING') self.skipWaiting();
  else if (msg.type === 'PYTHON_BASES') {
    event.waitUntil((async () => {
      await configReady;
      if (!addBases(msg.bases)) return;
      const cache = await caches.open(CONFIG_CACHE);
      await cache.put(CONFIG_URL, new Response(JSON.stringify({ pythonBases }), { headers: { 'Content-Type': 'application/json' } }));
    })());
  }
});

/* ----------------------------------------------------------- fetch */

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return;
  if (NEVER_HOSTS.test(url.hostname)) return;                                  // the Oracle: never touched

  if (url.origin !== self.location.origin) {
    event.respondWith(crossOrigin(req, url, event));
    return;
  }
  if (!url.pathname.startsWith(SCOPE_PATH)) return;
  const rel = url.pathname.slice(SCOPE_PATH.length);                           // '' for the root document
  if (rel.startsWith(API_PREFIX)) return;                                       // PC server API: never touched
  if (rel.startsWith('courses/') && /\.(json|md)$/i.test(rel)) { event.respondWith(staleWhileRevalidate(req, CONTENT_CACHE, event)); return; }
  if (SHELL_SET.has(rel) || rel === 'index.html') { event.respondWith(shellFirst(req, rel, event)); return; }
  event.respondWith(networkFirst(req, RUNTIME_CACHE, event));
});

async function crossOrigin(req, url, event) {
  await configReady;
  if (pythonBases.some((b) => url.href.startsWith(b))) return cacheFirst(req, PYTHON_CACHE, event);
  return fetch(req);
}

async function shellFirst(req, rel, event) {
  const cache = await caches.open(SHELL_CACHE);
  const key = rel === '' ? SCOPE : req;
  const hit = await cache.match(key, { ignoreSearch: true });
  if (hit) return hit;
  return networkFirst(req, RUNTIME_CACHE, event);       // not in the snapshot (e.g. the list is empty): behave like any other file
}

async function cacheFirst(req, cacheName, event) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(req, { ignoreVary: true });
  if (hit) return hit;
  const res = await fetch(req);                          // offline and not cached: the page sees a network error and explains it
  if (res.ok || res.type === 'opaque') event.waitUntil(cache.put(req, res.clone()).catch(() => {}));
  return res;
}

async function staleWhileRevalidate(req, cacheName, event) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(req);
  const update = fetch(req).then((res) => {
    if (res.ok) return cache.put(req, res.clone()).then(() => res, () => res);
    return res;
  }).catch(() => null);
  if (hit) { event.waitUntil(update); return hit; }
  return (await update) || Response.error();
}

async function networkFirst(req, cacheName, event) {
  const cache = await caches.open(cacheName);
  try {
    const res = await fetch(req);
    if (res.ok && res.type === 'basic') event.waitUntil(cache.put(req, res.clone()).catch(() => {}));
    return res;
  } catch (err) {
    const hit = await cache.match(req);
    if (hit) return hit;
    if (req.mode === 'navigate') {                       // offline deep link: the app shell handles the route
      const shell = await (await caches.open(SHELL_CACHE)).match(SCOPE, { ignoreSearch: true });
      if (shell) return shell;
    }
    return Response.error();
  }
}
