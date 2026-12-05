// Runs code on the PC server (real CPython) via the PyQuest server API.
//
//   POST api/run                  -> { runId }
//   GET  api/run/<id>/stream      -> SSE: `out` {stream,text} ... `result` <HarnessResult> ... `end`
//   POST api/run/<id>/stop        -> { stopped: true }
//   POST api/run/<id>/stdin {text}-> { ok: true }     (only for runs started with `interactive: true`)
//
// All URLs are relative (the site is served at "/" by the PC server, at "/learning/" on GitHub Pages).

const STOP_GRACE_MS = 4000; // if the stream does not deliver a result this long after stop, synthesize one

function failure(type, message, stdout = "", stderr = "") {
  return {
    ok: false, stdout, stderr,
    error: { type, message, line: null, traceback: "" },
    tests: [], figures: [], duration_ms: 0,
  };
}

export function createServerRuntime({ apiBase = "api/", info = {} } = {}) {
  function execute(request, { onOutput, onStatus } = {}) {
    let runId = null;
    let stopRequested = false;
    let source = null;
    let finished = false;
    let stdout = "", stderr = "";
    let resolveResult;
    const result = new Promise((res) => { resolveResult = res; });

    const finish = (res) => {
      if (finished) return;
      finished = true;
      if (source) { source.close(); source = null; }
      resolveResult(res);
    };
    const postStop = () => {
      if (runId === null) return;
      fetch(`${apiBase}run/${encodeURIComponent(runId)}/stop`, { method: "POST" }).catch(() => {});
      // the server normally answers with a "Stopped" result on the stream; guard against a lost stream
      setTimeout(() => {
        finish({ ...failure("Stopped", "Stopped.", stdout, stderr) });
      }, STOP_GRACE_MS);
    };

    // Interactive runs: one line for the program's next input(). Lines typed before the run id exists are queued.
    const interactive = request.interactive === true && request.mode !== "check";
    let inputChain = Promise.resolve();
    let runIdReady;
    const runIdPromise = new Promise((res) => { runIdReady = res; });
    const sendInput = (text) => {
      if (!interactive) return Promise.resolve(false);
      inputChain = inputChain.then(async () => {
        const id = await runIdPromise;
        if (finished || id === null) return false;
        try {
          const res = await fetch(`${apiBase}run/${encodeURIComponent(id)}/stdin`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: String(text) }),
          });
          return res.ok;
        } catch { return false; }
      });
      return inputChain;
    };

    const stop = () => {
      if (finished || stopRequested) return;
      stopRequested = true;
      if (runId === null) return; // handled as soon as the run id arrives
      postStop();
    };

    (async () => {
      try {
        if (onStatus) onStatus("Running on your PC…");
        const res = await fetch(`${apiBase}run`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(request),
        });
        if (!res.ok) {
          runIdReady(null);
          let detail = "";
          try { detail = (await res.text()).slice(0, 300); } catch { /* ignore */ }
          finish(failure("ServerError", `The PyQuest server refused the run (HTTP ${res.status}). ${detail}`.trim()));
          return;
        }
        runId = (await res.json()).runId;
        runIdReady(runId);
        if (stopRequested) {
          if (finished) return;
          postStop();
          // do not return: still open the stream so the (Stopped) result is delivered
        }
        source = new EventSource(`${apiBase}run/${encodeURIComponent(runId)}/stream`);
        source.addEventListener("out", (e) => {
          let d;
          try { d = JSON.parse(e.data); } catch { return; }
          if (d.stream === "stderr") stderr += d.text; else stdout += d.text;
          try { onOutput && onOutput(d.stream, d.text); } catch { /* ignore UI errors */ }
        });
        source.addEventListener("result", (e) => {
          try { finish(JSON.parse(e.data)); }
          catch { finish(failure("ServerError", "The server sent an unreadable result.", stdout, stderr)); }
        });
        source.addEventListener("end", () => {
          finish(failure("ServerError", "The server closed the stream without a result.", stdout, stderr));
        });
        source.onerror = () => {
          // EventSource would silently reconnect and replay; a run cannot be resumed, so give up.
          if (!finished) finish(failure("ConnectionError", "Lost the connection to the PyQuest server.", stdout, stderr));
        };
      } catch (err) {
        runIdReady(null);
        finish(failure("ConnectionError", `Could not reach the PyQuest server (${err.message || err}).`, stdout, stderr));
      }
    })();

    return { stop, result, sendInput, interactive };
  }

  return { execute, info };
}
