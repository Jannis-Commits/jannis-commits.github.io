// PWA glue: registers the service worker (sw.js) and shows the "new version" toast.
//
//   initPwa()   call once at boot. Does nothing unless service workers exist AND the page is a secure context
//               (GitHub Pages https, or http://localhost / 127.0.0.1). The PC server's plain-http LAN address
//               (http://192.168.x.x:8765) is not secure: the browser hides navigator.serviceWorker there, so this skips silently.
//
// Dev switches: ?sw=off  unregisters the worker and clears its caches (remembered in localStorage "pyquest-sw"),
//               ?sw=on   switches it back on. Handy while editing files on the PC server (the shell is cache-first).
//
// Update flow: a changed sw.js / js/sw-assets.js installs a new worker in the background. It waits (see sw.js) and this
// module shows the toast "A new version of PyQuest is available. Reload". The button posts SKIP_WAITING, the new
// worker takes over (controllerchange) and the page reloads.
import { h, icon } from './ui/components.js';
import { resolvePyodideBase, DEFAULT_PYODIDE_BASE } from './runtime/pyodide-runtime.js';

const FLAG = 'pyquest-sw';
const CHECK_EVERY_MS = 60 * 60 * 1000;   // an installed app can stay open for days: look for a new version now and then

function swEnabled() {
  const q = new URLSearchParams(location.search).get('sw');
  try {
    if (q === 'off') localStorage.setItem(FLAG, 'off');
    else if (q === 'on') localStorage.removeItem(FLAG);
    return localStorage.getItem(FLAG) !== 'off';
  } catch { return q !== 'off'; }
}

async function removeEverything() {
  try { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); } catch { /* ignore */ }
  try { for (const k of await caches.keys()) if (k.startsWith('pyquest-')) await caches.delete(k); } catch { /* ignore */ }
}

export function initPwa() {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return null;
  if (!swEnabled()) { removeEverything(); return null; }
  const go = () => register().catch((e) => console.warn('[PyQuest] service worker not registered', e));
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
  return true;
}

async function register() {
  // Relative URL: /learning/sw.js on GitHub Pages, /sw.js on the PC server. updateViaCache "none": the browser never
  // trusts the HTTP cache for sw.js and js/sw-assets.js when it looks for a new version.
  const reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
  const hadController = !!navigator.serviceWorker.controller;

  // Python from somewhere else than the default CDN (?pyodide=...): tell the worker to cache that origin cache-first, too.
  const base = resolvePyodideBase();
  if (base !== DEFAULT_PYODIDE_BASE) {
    navigator.serviceWorker.ready.then((r) => { if (r.active) r.active.postMessage({ type: 'PYTHON_BASES', bases: [base] }); });
  }

  if (reg.waiting && hadController) showUpdateToast(reg);
  reg.addEventListener('updatefound', () => {
    const worker = reg.installing;
    if (!worker) return;
    worker.addEventListener('statechange', () => {
      // "installed" with a controller = an update (the first install has no controller and activates by itself)
      if (worker.state === 'installed' && navigator.serviceWorker.controller) showUpdateToast(reg);
    });
  });

  let lastCheck = Date.now();
  const check = () => { lastCheck = Date.now(); reg.update().catch(() => {}); };
  setInterval(check, CHECK_EVERY_MS);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && Date.now() - lastCheck > CHECK_EVERY_MS / 2) check();
  });
}

/* ------------------------------------------------------------ update toast */

let reloading = false;
function showUpdateToast(reg) {
  if (document.querySelector('.toast-update')) return;
  const host = document.getElementById('toasts') || document.body;
  const reload = h('button', { class: 'btn btn-gold btn-sm toast-action', type: 'button' }, 'Reload');
  const later = h('button', { class: 'btn btn-ghost btn-icon btn-sm toast-dismiss', type: 'button', title: 'Later', 'aria-label': 'Dismiss' }, icon('x'));
  const el = h('div', { class: 'toast toast-update', role: 'status' },
    h('span', { class: 'toast-icon' }, icon('reset')),
    h('span', { class: 'toast-msg' }, 'A new version of PyQuest is available —'),
    reload, later);
  reload.addEventListener('click', (e) => {
    e.stopPropagation();
    reload.disabled = true;
    applyUpdate(reg);
  });
  later.addEventListener('click', (e) => { e.stopPropagation(); el.classList.remove('is-in'); setTimeout(() => el.remove(), 320); });
  host.append(el);
  requestAnimationFrame(() => el.classList.add('is-in'));
}

function applyUpdate(reg) {
  const waiting = reg.waiting;
  if (!waiting) { location.reload(); return; }
  reloading = true;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (reloading) location.reload(); }, { once: true });
  waiting.postMessage({ type: 'SKIP_WAITING' });
  setTimeout(() => { if (reloading) location.reload(); }, 5000);   // safety net: never leave the button dead
}
