// Runtime facade: picks the PC server (real CPython) when available, Pyodide (in the browser) otherwise.
//
//   await initRuntime()              -> { mode: "server" | "pyodide", info }
//   getMode()                        -> "server" | "pyodide"      (before init: "pyodide")
//   getInfo()                        -> /api/health JSON (server) or { python, pyodide } (pyodide)
//   canRun(lesson)                   -> false if lesson.runtime === "pc" && mode === "pyodide"
//   execute(request, { onOutput(stream, text), onStatus(text) }) -> { stop(), result: Promise<HarnessResult> }
//       request = harness request + { gui?: bool, timeout?: seconds, interactive?: bool }
//       handle = { stop(), result, interactive: bool, sendInput(text) }. `interactive` is true only in server mode
//       for a Run started with `interactive: true` (input() then reads live lines); Pyodide: false, sendInput no-op.
//   warmup()                         -> start loading Pyodide early (no-op in server mode)
//
// Detection: GET api/health returning JSON with name === "pyquest" (short timeout). For testing,
// ?runtime=pyodide or ?runtime=server on the page URL forces a mode.
import { createServerRuntime } from "./server-runtime.js";
import { createPyodideRuntime } from "./pyodide-runtime.js";

const HEALTH_TIMEOUT_MS = 1500;

let mode = "pyodide";
let info = { python: "3.14 (Pyodide)" };
let backend = null;
let initPromise = null;

async function detectServer() {
  const forced = (() => {
    try { return new URLSearchParams(globalThis.location?.search || "").get("runtime"); } catch { return null; }
  })();
  if (forced === "pyodide") return null;
  // The PC server is plain http (a https page may not call it) and never lives on file:// pages, so on the
  // online site (https://...github.io) skip the probe: no pointless request, no 404 in the console.
  const proto = globalThis.location?.protocol;
  if (forced !== "server" && proto !== "http:") return null;
  const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = ctl ? setTimeout(() => ctl.abort(), HEALTH_TIMEOUT_MS) : null;
  try {
    const res = await fetch("api/health", { cache: "no-store", signal: ctl?.signal });
    if (!res.ok) return null;
    const data = await res.json();
    return data && data.name === "pyquest" ? data : null;
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export function initRuntime() {
  if (!initPromise) {
    initPromise = (async () => {
      const health = await detectServer();
      if (health) {
        mode = "server";
        info = health;
        backend = createServerRuntime({ info: health });
      } else {
        mode = "pyodide";
        backend = createPyodideRuntime();
        info = backend.info;
      }
      return { mode, info };
    })();
  }
  return initPromise;
}

export const getMode = () => mode;
export const getInfo = () => info;

export function canRun(lesson) {
  return !(lesson && lesson.runtime === "pc" && mode === "pyodide");
}

export function warmup() {
  return initRuntime().then(() => (mode === "pyodide" && backend.warmup ? backend.warmup() : true));
}

export function execute(request, handlers = {}) {
  let inner = null;
  let stopped = false;
  let innerReady;
  const innerPromise = new Promise((res) => { innerReady = res; });
  const result = (async () => {
    await initRuntime();
    if (stopped) {
      innerReady(null);
      return {
        ok: false, stdout: "", stderr: "",
        error: { type: "Stopped", message: "Stopped.", line: null, traceback: "" },
        tests: [], figures: [], duration_ms: 0,
      };
    }
    inner = backend.execute(mode === "server" || !request.interactive ? request : { ...request, interactive: false }, handlers);
    innerReady(inner);
    return inner.result;
  })();
  // Only the PC server can feed live input(); the mode is known once initRuntime() has finished (before any run).
  const interactive = mode === "server" && request.interactive === true && request.mode !== "check";
  return {
    interactive,
    stop() {
      stopped = true;
      if (inner) inner.stop();
    },
    /** Send one line to the program's input(). Resolves true when the server took it. No-op (false) when not interactive. */
    sendInput(text) {
      if (!interactive) return Promise.resolve(false);
      return innerPromise.then((h) => (h && h.sendInput ? h.sendInput(text) : false));
    },
    result,
  };
}
