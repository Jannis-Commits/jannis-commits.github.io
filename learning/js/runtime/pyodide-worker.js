// Module Web Worker: runs Pyodide and the PyQuest harness.
//
// main -> worker:  { type: "init", base }                       load Pyodide (idempotent)
//                  { type: "run", id, request }                  run harness.execute(request)
// worker -> main:  { type: "status", text }
//                  { type: "ready" }
//                  { type: "running", id }                       packages are loaded, user code starts now
//                  { type: "out", id, stream, text }             live stdout/stderr
//                  { type: "result", id, result }
//                  { type: "fatal", message }                    Pyodide could not be loaded
//
// Stop/timeout are handled by the main thread terminating this worker.

const DEFAULT_BASE = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/";
const HARNESS_URL = new URL("./harness.py", import.meta.url).href; // resolved against this module's URL

let pyodide = null;
let initPromise = null;

const post = (msg) => self.postMessage(msg);
const status = (text) => post({ type: "status", text });

const PY_BOOT = `
import os, shutil, sys, itertools
if "/pq" not in sys.path:
    sys.path.insert(0, "/pq")
import harness
_counter = itertools.count(1)

def pq_run(request_json, emit):
    d = "/tmp/pq-run-%d" % next(_counter)
    os.makedirs(d, exist_ok=True)
    os.chdir(d)
    try:
        return harness.execute_json(request_json, emit)
    finally:
        os.chdir("/home/pyodide")
        shutil.rmtree(d, ignore_errors=True)
`;

async function init(base) {
  base = (base || DEFAULT_BASE).replace(/\/?$/, "/");
  status("Loading Python…");
  const { loadPyodide } = await import(/* @vite-ignore */ base + "pyodide.mjs");
  pyodide = await loadPyodide({ indexURL: base });
  status("Preparing the grader…");
  const res = await fetch(HARNESS_URL, { cache: "no-cache" });
  if (!res.ok) throw new Error(`Could not load harness.py (HTTP ${res.status})`);
  const src = await res.text();
  try { pyodide.FS.mkdir("/pq"); } catch { /* exists */ }
  pyodide.FS.writeFile("/pq/harness.py", src);
  pyodide.runPython(PY_BOOT);
  post({ type: "ready" });
}

function ensureInit(base) {
  if (!initPromise) {
    initPromise = init(base).catch((err) => {
      post({ type: "fatal", message: String((err && err.message) || err) });
      throw err;
    });
  }
  return initPromise;
}

function friendlyPackageStatus(msg) {
  // Pyodide messages: "Loading numpy, python-dateutil" / "Loaded numpy" -> "Installing numpy…"
  const m = /^Loading (.+)$/.exec(msg);
  if (m) return `Installing ${m[1]}…`;
  return null;
}

// Pyodide does not throw when a package download fails: it reports "The following error occurred while loading X:"
// and then the error text ("Failed to fetch") through errorCallback, and the import later fails with ModuleNotFoundError.
// We collect those reports and turn a failed download into a clear error (see run()).
class PackageDownloadError extends Error {
  constructor(names) { super("Failed to fetch"); this.pqNames = names; }
}

async function loadPackagesFor(sources) {
  const failed = [];
  let fetchFailed = false;
  const opts = {
    messageCallback: (msg) => { const s = friendlyPackageStatus(msg); if (s) status(s); },
    errorCallback: (msg) => {
      const m = /error occurred while loading ([^:\s]+)/i.exec(msg);
      if (m) failed.push(m[1]);
      else if (/failed to fetch|networkerror|load failed|network/i.test(msg)) fetchFailed = true;
    },
  };
  for (const src of sources) {
    if (src) await pyodide.loadPackagesFromImports(src, opts);
  }
  if (failed.length && fetchFailed) throw new PackageDownloadError(failed);
}

function packageNames(names) {
  return names.length > 1 ? `${names[0]} and ${names.length - 1} more package${names.length > 2 ? "s" : ""}` : names[0];
}

// Output flood protection: the first ~1000 chunks are posted immediately (so output before a hang is
// never lost), after that chunks are batched every 40 ms. Total output is capped.
function makeEmitter(id) {
  let count = 0, total = 0, buf = { stdout: "", stderr: "" }, last = 0, dropped = false;
  const flush = () => {
    for (const stream of ["stdout", "stderr"]) {
      if (buf[stream]) { post({ type: "out", id, stream, text: buf[stream] }); buf[stream] = ""; }
    }
    last = performance.now();
  };
  const emit = (stream, text) => {
    total += text.length;
    if (total > 4_000_000) {
      if (!dropped) { dropped = true; post({ type: "out", id, stream: "stderr", text: "\n[output truncated]\n" }); }
      return;
    }
    count++;
    if (count <= 1000) { post({ type: "out", id, stream, text }); return; }
    buf[stream] += text;
    if (performance.now() - last > 40 || buf[stream].length > 16384) flush();
  };
  return { emit, flush };
}

async function run(id, request) {
  try {
    await ensureInit();
    const code = request.code || "";
    const tests = request.tests || "";
    status("Checking imports…");
    await loadPackagesFor([code, tests]);
    status("Running…");
    post({ type: "running", id });
    const { emit, flush } = makeEmitter(id);
    const fn = pyodide.globals.get("pq_run");
    let resultJson;
    try {
      resultJson = fn(JSON.stringify(request), emit);
    } finally {
      fn.destroy();
    }
    flush();
    post({ type: "result", id, result: JSON.parse(resultJson) });
  } catch (err) {
    let error = { type: "RuntimeError", message: String((err && err.message) || err), line: null, traceback: "" };
    if (err instanceof PackageDownloadError) {
      // A package could not be downloaded (and the service worker has no copy yet).
      const names = packageNames(err.pqNames);
      const offline = self.navigator && self.navigator.onLine === false;
      error = offline
        ? { type: "Offline", message: `Python needs internet once to download ${names}. Connect and run again.`, line: null, traceback: "" }
        : { type: "RuntimeError", message: `Could not download ${names}. Check your internet connection and run again.`, line: null, traceback: "" };
    }
    post({
      type: "result", id,
      result: { ok: false, stdout: "", stderr: "", error, tests: [], figures: [], duration_ms: 0 },
    });
  }
}

self.onmessage = (e) => {
  const msg = e.data || {};
  if (msg.type === "init") ensureInit(msg.base).catch(() => {});
  else if (msg.type === "run") run(msg.id, msg.request);
};
