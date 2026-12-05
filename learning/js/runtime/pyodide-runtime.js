// Runs code in Pyodide inside a Web Worker. Used when the PC server is not available (GitHub Pages).
//
//   const rt = createPyodideRuntime({ base });
//   rt.warmup()                     // start loading Pyodide in the background (optional)
//   const { stop, result } = rt.execute(request, { onOutput, onStatus, timeout })
//
// Timeout (default 15 s, counted from the moment the user code starts) and stop() terminate the worker
// and create a fresh one; `result` then resolves with error.type "Timeout" / "Stopped".

export const PYODIDE_VERSION = "314.0.8";
export const DEFAULT_PYODIDE_BASE = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
const MAX_KEPT = 1_000_000; // characters of stdout/stderr kept for synthesized results

const WORKER_URL = new URL("./pyodide-worker.js", import.meta.url);

/** Resolve the Pyodide base URL: ?pyodide=<url> > localStorage["pyquest-pyodide-base"] > jsDelivr CDN. */
export function resolvePyodideBase() {
  try {
    const q = new URLSearchParams(globalThis.location?.search || "").get("pyodide");
    if (q) return normalizeBase(q);
  } catch { /* ignore */ }
  try {
    const s = globalThis.localStorage?.getItem("pyquest-pyodide-base");
    if (s) return normalizeBase(s);
  } catch { /* ignore */ }
  return DEFAULT_PYODIDE_BASE;
}
const normalizeBase = (b) => new URL(b.replace(/\/?$/, "/"), globalThis.location?.href || undefined).href;

function synthesized(type, message, out, err, started) {
  return {
    ok: false,
    stdout: out, stderr: err,
    error: { type, message, line: null, traceback: "" },
    tests: [], figures: [],
    duration_ms: started ? Math.round(performance.now() - started) : 0,
  };
}

export function createPyodideRuntime({ base } = {}) {
  const baseUrl = base ? normalizeBase(base) : resolvePyodideBase();
  let worker = null;
  let ready = null;        // Promise: Pyodide + harness loaded in the current worker
  let isReady = false;
  let current = null;      // job whose "run" message is in flight
  let queue = Promise.resolve();
  let nextId = 1;
  let statusListener = null;
  let lastStatus = "";

  function setStatus(text) {
    lastStatus = text;
    if (statusListener) { try { statusListener(text); } catch { /* ignore UI errors */ } }
  }

  function startWorker() {
    const w = new Worker(WORKER_URL, { type: "module" });
    let resolveReady, rejectReady;
    const myReady = new Promise((res, rej) => { resolveReady = res; rejectReady = rej; });
    myReady.catch(() => {}); // failures are surfaced through run results
    w.onmessage = (e) => {
      if (w !== worker) return; // message from a terminated worker
      const m = e.data;
      switch (m.type) {
        case "status": setStatus(m.text); break;
        case "ready": isReady = true; resolveReady(); break;
        case "fatal": rejectReady(new Error(m.message)); break;
        case "running": if (current && current.id === m.id) startTimer(current); break;
        case "out": if (current && current.id === m.id) onOut(current, m.stream, m.text); break;
        case "result": if (current && current.id === m.id) finish(current, m.result); break;
      }
    };
    w.onerror = (e) => {
      if (w !== worker) return;
      const msg = e?.message || "The Python worker crashed.";
      rejectReady(new Error(msg));
      if (current) {
        const job = current;
        finish(job, synthesized("RuntimeError", msg, job.stdout, job.stderr, job.started));
        discardWorker();
      }
    };
    worker = w;
    ready = myReady;
    isReady = false;
    w.postMessage({ type: "init", base: baseUrl });
    return myReady;
  }

  function discardWorker() {
    if (worker) { worker.terminate(); worker = null; }
    ready = null;
    isReady = false;
  }

  function recreateWorker() {
    discardWorker();
    startWorker(); // warm the replacement in the background
  }

  function onOut(job, stream, text) {
    if (stream === "stderr") { if (job.stderr.length < MAX_KEPT) job.stderr += text; }
    else if (job.stdout.length < MAX_KEPT) job.stdout += text;
    try { job.onOutput && job.onOutput(stream, text); } catch { /* UI errors must not break the run */ }
  }

  function startTimer(job) {
    job.started = performance.now();
    job.timer = setTimeout(() => {
      kill(job, "Timeout", `Your code ran for more than ${Math.round(job.timeoutMs / 1000)} seconds and was stopped. ` +
        "Is there an infinite loop?");
    }, job.timeoutMs);
  }

  function finish(job, res) {
    if (job.finished) return;
    job.finished = true;
    clearTimeout(job.timer);
    if (current === job) current = null;
    if (statusListener === job.onStatus) statusListener = null;
    job.resolve(res);
  }

  function kill(job, type, message) {
    if (job.finished) return;
    finish(job, synthesized(type, message, job.stdout, job.stderr, job.started));
    recreateWorker();
  }

  function stopJob(job) {
    if (job.finished) return;
    if (current === job) kill(job, "Stopped", "Stopped.");
    else finish(job, synthesized("Stopped", "Stopped.", "", "", null)); // queued or still loading Pyodide
  }

  async function runJob(job, request) {
    if (job.finished) return;
    statusListener = job.onStatus;
    if (!worker) startWorker();
    if (!isReady && lastStatus && job.onStatus) job.onStatus(lastStatus);
    try {
      await ready;
    } catch (err) {
      discardWorker(); // dead worker: the next run starts a fresh one
      // Offline and Python was never downloaded (the service worker has nothing cached): say so in plain words.
      const offline = typeof navigator !== "undefined" && navigator.onLine === false;
      finish(job, offline
        ? synthesized("Offline", "Python needs internet once to download its runtime. Connect and run again.", "", "", null)
        : synthesized("RuntimeError", `Could not load the Python runtime (${err.message}). Are you online?`, "", "", null));
      return;
    }
    if (job.finished) return;
    current = job;
    worker.postMessage({ type: "run", id: job.id, request });
    await job.promise; // resolves on result, timeout, stop or crash
  }

  function execute(request, { onOutput, onStatus, timeout } = {}) {
    const job = {
      id: nextId++, request, onOutput, onStatus,
      timeoutMs: (timeout ?? request.timeout ?? 15) * 1000,
      stdout: "", stderr: "", started: null, timer: null, finished: false,
    };
    job.promise = new Promise((resolve) => { job.resolve = resolve; });
    queue = queue.then(() => runJob(job, request)).catch(() => {});
    return { stop: () => stopJob(job), result: job.promise };
  }

  function warmup() {
    if (!worker) startWorker();
    return ready.then(() => true, () => false);
  }

  return {
    execute,
    warmup,
    base: baseUrl,
    info: { python: "3.14 (Pyodide)", pyodide: PYODIDE_VERSION },
  };
}
