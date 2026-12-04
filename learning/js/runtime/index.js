// Runtime facade: picks the PC server (real CPython) when available, Pyodide (in the browser) otherwise.
//
//   await initRuntime()              -> { mode: "server" | "pyodide", info }
//   getMode()                        -> "server" | "pyodide"      (before init: "pyodide")
//   getInfo()                        -> /api/health JSON (server) or { python, pyodide } (pyodide)
//   canRun(lesson)                   -> false if lesson.runtime === "pc" && mode === "pyodide"
//   execute(request, { onOutput(stream, text), onStatus(text) }) -> { stop(), result: Promise<HarnessResult> }
//       request = harness request + { gui?: bool, timeout?: seconds }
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
  const result = (async () => {
    await initRuntime();
    if (stopped) {
      return {
        ok: false, stdout: "", stderr: "",
        error: { type: "Stopped", message: "Stopped.", line: null, traceback: "" },
        tests: [], figures: [], duration_ms: 0,
      };
    }
    inner = backend.execute(request, handlers);
    return inner.result;
  })();
  return {
    stop() {
      stopped = true;
      if (inner) inner.stop();
    },
    result,
  };
}
