#!/usr/bin/env python3
"""PyQuest PC server.

Stdlib only.  Does three things:

1. serves the static site (the ``learning/`` folder) at ``/``;
2. runs learners' Python code in real CPython through ``js/runtime/harness.py``
   (``POST /api/run`` + SSE stream), so PC-only courses work;
3. can listen on the LAN (``--lan``) so an iPad can use it over the home WLAN.

The API contract is documented in ``docs/ARCHITECTURE.md`` ("PC server API").

There is NO authentication.  Only use ``--lan`` on a network you trust.
"""

from __future__ import annotations

import argparse
import codecs
import json
import mimetypes
import os
import platform
import posixpath
import re
import secrets
import select
import shutil
import signal
import socket
import subprocess
import sys
import tempfile
import threading
import time
import urllib.parse
import webbrowser
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from importlib import metadata

SERVER_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(SERVER_DIR)  # the learning/ folder
DEFAULT_HARNESS = os.path.join(ROOT, "js", "runtime", "harness.py")

API_VERSION = "1"
IS_WINDOWS = os.name == "nt"

MAX_CONCURRENT_RUNS = 4
DEFAULT_TIMEOUT = 15.0
MAX_TIMEOUT = 600.0
UNCLAIMED_RUN_TTL = 60.0     # seconds a run may wait for its SSE stream
KEEPALIVE_INTERVAL = 15.0    # seconds between SSE keep-alive comments
MAX_BODY_BYTES = 5 * 1024 * 1024
MAX_CAPTURE_CHARS = 1_000_000    # captured stdout/stderr kept for synthesized results
MAX_STREAM_CHARS = 8_000_000     # total output streamed per run before truncation

# (health key, PyPI distribution name)
PACKAGES = [
    ("numpy", "numpy"),
    ("pandas", "pandas"),
    ("matplotlib", "matplotlib"),
    ("pygame", "pygame-ce"),
    ("ursina", "ursina"),
    ("fastapi", "fastapi"),
    ("uvicorn", "uvicorn"),
    ("httpx", "httpx"),
    ("requests", "requests"),
]

MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".htm": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".md": "text/markdown; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
    ".py": "text/x-python; charset=utf-8",
    ".webmanifest": "application/manifest+json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".webp": "image/webp",
    ".ico": "image/x-icon",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".ttf": "font/ttf",
    ".otf": "font/otf",
    ".wasm": "application/wasm",
    ".map": "application/json; charset=utf-8",
    ".mp3": "audio/mpeg",
    ".ogg": "audio/ogg",
    ".wav": "audio/wav",
}

# Path components that are never served (matched on every component).
BLOCKED_COMPONENTS = {".venv", "venv", "__pycache__", "node_modules", ".git"}

RUN_ID_RE = re.compile(r"^[0-9a-f]{8,64}$")


def log(msg: str) -> None:
    print(msg, flush=True)


# --------------------------------------------------------------------------
# Process-tree killing
# --------------------------------------------------------------------------

def kill_tree(proc: subprocess.Popen) -> None:
    """Kill ``proc`` and all of its descendants (Linux + Windows)."""
    pid = proc.pid
    if IS_WINDOWS:
        if proc.poll() is not None:
            return
        try:
            subprocess.run(
                ["taskkill", "/T", "/F", "/PID", str(pid)],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                stdin=subprocess.DEVNULL,
                creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
                timeout=10,
            )
        except Exception:
            pass
        try:
            proc.kill()  # fallback if taskkill is missing or failed
        except Exception:
            pass
    else:
        try:
            # start_new_session=True made pid the process-group id
            os.killpg(pid, signal.SIGKILL)
        except (ProcessLookupError, PermissionError):
            pass
        except Exception:
            try:
                proc.kill()
            except Exception:
                pass


# --------------------------------------------------------------------------
# A single run
# --------------------------------------------------------------------------

class Run:
    def __init__(self, registry: "RunRegistry", request: dict, harness: str):
        self.registry = registry
        self.id = secrets.token_hex(8)
        self.mode = request.get("mode", "run")
        self.gui = bool(request.get("gui"))
        # Interactive input() (Run only): the harness reads further input() lines from the stdin pipe.
        self.interactive = request.get("interactive") is True and self.mode == "run"
        self.stdin_lock = threading.Lock()
        self.created = time.monotonic()
        self.claimed = False          # an SSE stream attached
        self.cond = threading.Condition()
        self.events: list[bytes] = []
        self.done = False             # "end" event appended
        self.finished = False         # process finished (result ready)
        self.reason: str | None = None  # "Timeout" | "Stopped"
        self.stream_chars = 0
        self.truncated = False
        self.out_buf = {"stdout": [], "stderr": []}
        self.out_len = {"stdout": 0, "stderr": 0}
        self.tmpdir = tempfile.mkdtemp(prefix="pyquest-run-")
        self.request_path = os.path.join(self.tmpdir, "request.json")
        self.result_path = os.path.join(self.tmpdir, "result.json")
        self.proc: subprocess.Popen | None = None
        self.thread: threading.Thread | None = None
        self.started = time.monotonic()

        if (self.gui or self.interactive) and self.mode == "run":
            # GUI and interactive runs wait for a person: no timeout, only Stop (or closing the page) ends them.
            self.timeout: float | None = None
        else:
            self.timeout = _clamp_timeout(request.get("timeout"))

        with open(self.request_path, "w", encoding="utf-8") as fh:
            json.dump(request, fh)

        env = os.environ.copy()
        env["PYTHONUNBUFFERED"] = "1"
        env["PYTHONIOENCODING"] = "utf-8"
        env["PYTHONUTF8"] = "1"
        env["MPLBACKEND"] = "Agg"
        env["PYGAME_HIDE_SUPPORT_PROMPT"] = "1"   # no "pygame 2.x ... Hello from the pygame community" banner
        if self.mode == "check" and self.gui:
            env["SDL_VIDEODRIVER"] = "dummy"
            env["SDL_AUDIODRIVER"] = "dummy"

        kwargs: dict = {}
        if IS_WINDOWS:
            kwargs["creationflags"] = subprocess.CREATE_NEW_PROCESS_GROUP
        else:
            kwargs["start_new_session"] = True

        self.proc = subprocess.Popen(
            [sys.executable, harness, "request.json", "result.json"],
            cwd=self.tmpdir,
            env=env,
            stdin=subprocess.PIPE if self.interactive else subprocess.DEVNULL,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            bufsize=0,
            **kwargs,
        )
        self.thread = threading.Thread(target=self._supervise, name=f"run-{self.id}", daemon=True)
        self.thread.start()

    # -- events ------------------------------------------------------------

    def _push(self, event: str, data: str | None) -> None:
        payload = f"event: {event}\n"
        if data is not None:
            payload += f"data: {data}\n"
        payload += "\n"
        with self.cond:
            self.events.append(payload.encode("utf-8"))
            if event == "end":
                self.done = True
            self.cond.notify_all()

    def _emit_out(self, stream: str, text: str) -> None:
        # keep a capped copy for synthesized results
        if self.out_len[stream] < MAX_CAPTURE_CHARS:
            self.out_buf[stream].append(text)
            self.out_len[stream] += len(text)
        if self.stream_chars >= MAX_STREAM_CHARS:
            if not self.truncated:
                self.truncated = True
                self._push("out", json.dumps(
                    {"stream": "stderr", "text": "\n[PyQuest: output truncated]\n"}))
            return
        self.stream_chars += len(text)
        self._push("out", json.dumps({"stream": stream, "text": text}, ensure_ascii=False))

    def _pump(self, pipe, name: str) -> None:
        decoder = codecs.getincrementaldecoder("utf-8")(errors="replace")
        try:
            while True:
                data = pipe.read(4096)  # unbuffered: returns as soon as anything arrives
                if not data:
                    break
                text = decoder.decode(data)
                if text:
                    self._emit_out(name, text)
            tail = decoder.decode(b"", final=True)
            if tail:
                self._emit_out(name, tail)
        except (OSError, ValueError):
            pass
        finally:
            try:
                pipe.close()
            except Exception:
                pass

    # -- control -----------------------------------------------------------

    def write_stdin(self, text: str) -> str:
        """Send one line to an interactive run. Returns "ok", "not_interactive" or "finished"."""
        if not self.interactive:
            return "not_interactive"
        with self.cond:
            if self.finished or self.proc is None or self.reason is not None:
                return "finished"
        with self.stdin_lock:
            pipe = self.proc.stdin if self.proc is not None else None
            if pipe is None or pipe.closed:
                return "finished"
            try:
                pipe.write((text + "\n").encode("utf-8"))
                pipe.flush()
            except (OSError, ValueError):   # the program already exited (broken pipe)
                return "finished"
        return "ok"

    def _close_stdin(self) -> None:
        with self.stdin_lock:
            pipe = self.proc.stdin if self.proc is not None else None
            if pipe is not None:
                try:
                    pipe.close()
                except Exception:
                    pass

    def stop(self, reason: str = "Stopped") -> bool:
        """Kill the run. Returns True if it was still running."""
        with self.cond:
            if self.finished or self.proc is None:
                return False
            if self.reason is None:
                self.reason = reason
        kill_tree(self.proc)
        if self.interactive:
            self._close_stdin()
        return True

    def _supervise(self) -> None:
        proc = self.proc
        assert proc is not None
        readers = [
            threading.Thread(target=self._pump, args=(proc.stdout, "stdout"), daemon=True),
            threading.Thread(target=self._pump, args=(proc.stderr, "stderr"), daemon=True),
        ]
        for t in readers:
            t.start()
        try:
            try:
                proc.wait(timeout=self.timeout)
            except subprocess.TimeoutExpired:
                self.stop("Timeout")
                proc.wait()
            if not IS_WINDOWS:
                # reap stray grandchildren left in the process group
                kill_tree(proc)
            if self.interactive:
                self._close_stdin()
            for t in readers:
                t.join(timeout=3)
            result = self._collect_result(proc.returncode)
        except Exception as exc:  # never let the supervisor die silently
            result = self._synth("HarnessError", f"Server error: {exc}")
        with self.cond:
            self.finished = True
        elapsed = time.monotonic() - self.started
        log(f"[run {self.id}] {self.mode}{' gui' if self.gui else ''} "
            f"ok={result.get('ok')} "
            f"{(result.get('error') or {}).get('type') or 'done'} "
            f"exit={proc.returncode} {elapsed:.2f}s")
        self._push("result", json.dumps(result, ensure_ascii=False))
        self._push("end", None)

    # -- result ------------------------------------------------------------

    def _synth(self, etype: str, message: str, traceback: str = "") -> dict:
        return {
            "ok": False,
            "stdout": "".join(self.out_buf["stdout"]),
            "stderr": "".join(self.out_buf["stderr"]),
            "error": {"type": etype, "message": message, "line": None, "traceback": traceback},
            "tests": [],
            "figures": [],
            "duration_ms": int((time.monotonic() - self.started) * 1000),
        }

    def _collect_result(self, returncode) -> dict:
        if self.reason == "Timeout":
            return self._synth(
                "Timeout", f"Your program ran longer than {self.timeout:g} seconds and was stopped.")
        if self.reason == "Stopped":
            return self._synth("Stopped", "The run was stopped.")
        try:
            with open(self.result_path, "r", encoding="utf-8") as fh:
                result = json.load(fh)
            if isinstance(result, dict):
                result.setdefault("duration_ms", int((time.monotonic() - self.started) * 1000))
                return result
        except (OSError, ValueError):
            pass
        tail = "".join(self.out_buf["stderr"])[-4000:]
        return self._synth(
            "HarnessError",
            f"The harness exited (code {returncode}) without producing a result.",
            tail,
        )

    # -- cleanup -----------------------------------------------------------

    def dispose(self) -> None:
        """Remove from registry, make sure the process is dead, delete temp dir."""
        self.registry.remove(self)
        self.stop("Stopped")
        if self.thread is not None and self.thread is not threading.current_thread():
            self.thread.join(timeout=10)
        for attempt in range(6):  # Windows can hold files a moment longer
            shutil.rmtree(self.tmpdir, ignore_errors=True)
            if not os.path.exists(self.tmpdir):
                break
            time.sleep(0.3 * (attempt + 1))


def _clamp_timeout(value) -> float:
    try:
        t = float(value)
    except (TypeError, ValueError):
        return DEFAULT_TIMEOUT
    if t != t or t <= 0:  # NaN or non-positive
        return DEFAULT_TIMEOUT
    return min(t, MAX_TIMEOUT)


class RunRegistry:
    def __init__(self) -> None:
        self.lock = threading.Lock()
        self.runs: dict[str, Run] = {}
        self.pending = 0   # slots reserved while a Run is being constructed

    def create(self, request: dict, harness: str) -> Run | None:
        """Create a run, or return None when the concurrency limit is reached."""
        with self.lock:
            active = sum(1 for r in self.runs.values() if not r.finished) + self.pending
            if active >= MAX_CONCURRENT_RUNS:
                return None
            self.pending += 1
        try:
            run = Run(self, request, harness)
        except BaseException:
            with self.lock:
                self.pending -= 1
            raise
        with self.lock:
            self.pending -= 1
            self.runs[run.id] = run
        return run

    def get(self, run_id: str) -> Run | None:
        with self.lock:
            return self.runs.get(run_id)

    def remove(self, run: Run) -> None:
        with self.lock:
            self.runs.pop(run.id, None)

    def reap_unclaimed(self) -> None:
        now = time.monotonic()
        with self.lock:
            stale = [r for r in self.runs.values()
                     if not r.claimed and now - r.created > UNCLAIMED_RUN_TTL]
        for run in stale:
            threading.Thread(target=run.dispose, daemon=True).start()

    def kill_all(self) -> None:
        with self.lock:
            runs = list(self.runs.values())
        for run in runs:
            run.stop("Stopped")
        for run in runs:
            if run.thread is not None:
                run.thread.join(timeout=3)
            shutil.rmtree(run.tmpdir, ignore_errors=True)


# --------------------------------------------------------------------------
# HTTP server
# --------------------------------------------------------------------------

class PyQuestServer(ThreadingHTTPServer):
    daemon_threads = True
    # On Windows SO_REUSEADDR lets a second process bind the same port.
    allow_reuse_address = not IS_WINDOWS
    request_queue_size = 32

    def __init__(self, addr, handler, *, harness: str, lan: bool, strict_hosts: bool):
        self.harness = harness
        self.lan = lan
        self.strict_hosts = strict_hosts
        self.registry = RunRegistry()
        super().__init__(addr, handler)


def package_versions() -> dict:
    out = {}
    for key, dist in PACKAGES:
        try:
            out[key] = metadata.version(dist)
        except metadata.PackageNotFoundError:
            out[key] = None
        except Exception:
            out[key] = None
    if out.get("pygame") is None:  # plain pygame also counts
        try:
            out["pygame"] = metadata.version("pygame")
        except Exception:
            pass
    return out


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    server_version = "PyQuest"
    sys_version = ""
    server: PyQuestServer

    def log_message(self, fmt, *args):  # quiet: we log runs ourselves
        pass

    # -- helpers -----------------------------------------------------------

    def _send_bytes(self, status, body: bytes, ctype: str, head_only=False, extra=None):
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-cache")
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        if not head_only:
            self.wfile.write(body)

    def _json(self, status, obj, head_only=False):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self._send_bytes(status, body, "application/json; charset=utf-8", head_only)

    def _error(self, status, message, **extra):
        self._json(status, {"error": message, **extra})

    def _check_origin(self) -> bool:
        """Guard against other websites driving the server from the browser."""
        host = (self.headers.get("Host") or "").strip().lower()
        if self.server.strict_hosts:
            name = host.rsplit(":", 1)[0] if not host.startswith("[") else host.split("]")[0] + "]"
            if name not in ("localhost", "127.0.0.1", "[::1]"):
                self._error(403, "Forbidden host")
                return False
        origin = self.headers.get("Origin")
        if origin and origin != "null":
            if urllib.parse.urlsplit(origin).netloc.lower() != host:
                self._error(403, "Cross-origin requests are not allowed")
                return False
        elif origin == "null":
            self._error(403, "Cross-origin requests are not allowed")
            return False
        return True

    # -- routing -----------------------------------------------------------

    def do_GET(self):
        self._route("GET")

    def do_HEAD(self):
        self._route("HEAD")

    def do_POST(self):
        self._route("POST")

    def do_PUT(self):
        self._error(405, "Method not allowed")

    do_DELETE = do_PATCH = do_PUT

    def _route(self, method: str):
        try:
            path = urllib.parse.urlsplit(self.path).path
            if path == "/api" or path.startswith("/api/"):
                if not self._check_origin():
                    self.close_connection = True
                    return
                return self._api(method, path)
            if method in ("GET", "HEAD"):
                return self._static(path, head_only=(method == "HEAD"))
            self.close_connection = True
            return self._error(405, "Method not allowed")
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            self.close_connection = True
        except Exception as exc:  # pragma: no cover
            self.close_connection = True
            try:
                self._error(500, f"Internal error: {exc}")
            except Exception:
                pass

    # -- API ---------------------------------------------------------------

    def _api(self, method: str, path: str):
        parts = [p for p in path.split("/") if p]  # ["api", ...]
        if parts == ["api", "health"] and method in ("GET", "HEAD"):
            return self._json(200, {
                "ok": True,
                "name": "pyquest",
                "version": API_VERSION,
                "python": platform.python_version(),
                "os": platform.system(),
                "lan": self.server.lan,
                "packages": package_versions(),
            }, head_only=(method == "HEAD"))
        if parts == ["api", "run"] and method == "POST":
            return self._api_run()
        if len(parts) == 4 and parts[:2] == ["api", "run"]:
            run_id, action = parts[2], parts[3]
            if not RUN_ID_RE.match(run_id):
                return self._error(404, "Unknown run")
            if action == "stream" and method == "GET":
                return self._api_stream(run_id)
            if action == "stop" and method == "POST":
                return self._api_stop(run_id)
            if action == "stdin" and method == "POST":
                return self._api_stdin(run_id)
        self.close_connection = True
        return self._error(404, "Not found")

    def _read_json_body(self):
        try:
            length = int(self.headers.get("Content-Length") or "0")
        except ValueError:
            length = -1
        if length < 0 or length > MAX_BODY_BYTES:
            self.close_connection = True
            self._error(413 if length > 0 else 400, "Bad or too large request body")
            return None
        raw = self.rfile.read(length) if length else b""
        try:
            data = json.loads(raw.decode("utf-8")) if raw else {}
        except (ValueError, UnicodeDecodeError):
            self._error(400, "Body must be valid JSON")
            return None
        if not isinstance(data, dict):
            self._error(400, "Body must be a JSON object")
            return None
        return data

    def _api_run(self):
        request = self._read_json_body()
        if request is None:
            return
        if request.get("mode", "run") not in ("run", "check"):
            return self._error(400, "mode must be 'run' or 'check'")
        request.setdefault("mode", "run")
        if not isinstance(request.get("code"), str):
            return self._error(400, "code must be a string")
        harness = self.server.harness
        if not os.path.isfile(harness):
            return self._error(500, f"Harness not found: {harness}")
        try:
            run = self.server.registry.create(request, harness)
        except Exception as exc:
            return self._error(500, f"Could not start Python: {exc}")
        if run is None:
            return self._error(429, f"Too many runs at once (max {MAX_CONCURRENT_RUNS})")
        self._json(200, {"runId": run.id})

    def _api_stop(self, run_id: str):
        run = self.server.registry.get(run_id)
        if run is None:
            return self._json(404, {"stopped": False, "error": "Unknown run"})
        self._json(200, {"stopped": run.stop("Stopped")})

    def _api_stdin(self, run_id: str):
        """POST api/run/<id>/stdin {text}: one line for an interactive run's input()."""
        data = self._read_json_body()
        if data is None:
            return
        text = data.get("text")
        if not isinstance(text, str):
            return self._error(400, "text must be a string")
        run = self.server.registry.get(run_id)
        if run is None:
            return self._json(404, {"ok": False, "error": "Unknown run"})
        status = run.write_stdin(text)
        if status == "ok":
            return self._json(200, {"ok": True})
        if status == "not_interactive":
            return self._json(409, {"ok": False, "error": "This run is not interactive"})
        self._json(409, {"ok": False, "error": "The run has finished"})

    def _api_stream(self, run_id: str):
        registry = self.server.registry
        run = registry.get(run_id)
        if run is None:
            return self._error(404, "Unknown run")
        with run.cond:
            already = run.claimed
            run.claimed = True
        if already:
            return self._error(409, "Run stream already attached")

        self.close_connection = True
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream; charset=utf-8")
        self.send_header("Cache-Control", "no-cache")
        self.send_header("Connection", "close")
        self.send_header("X-Accel-Buffering", "no")
        self.end_headers()
        try:
            self.wfile.write(b": pyquest\n\n")
            self.wfile.flush()
            idx = 0
            last_write = time.monotonic()
            while True:
                with run.cond:
                    if idx >= len(run.events) and not run.done:
                        run.cond.wait(1.0)
                    batch = run.events[idx:]
                    idx += len(batch)
                    finished = run.done and idx >= len(run.events)
                if batch:
                    self.wfile.write(b"".join(batch))
                    self.wfile.flush()
                    last_write = time.monotonic()
                elif not finished:
                    if self._client_gone():
                        break
                    if time.monotonic() - last_write >= KEEPALIVE_INTERVAL:
                        self.wfile.write(b": keep-alive\n\n")
                        self.wfile.flush()
                        last_write = time.monotonic()
                if finished:
                    break
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError, OSError):
            pass  # client went away: dispose() below kills the run
        finally:
            run.dispose()

    def _client_gone(self) -> bool:
        """True if the browser closed the SSE connection (detected without writing)."""
        try:
            readable, _, _ = select.select([self.connection], [], [], 0)
            if readable:
                return self.connection.recv(1, socket.MSG_PEEK) == b""
        except (OSError, ValueError):
            return True
        return False

    # -- static files ------------------------------------------------------

    def _resolve(self, url_path: str):
        """Map a URL path to a file inside ROOT, or None."""
        try:
            decoded = urllib.parse.unquote(url_path, errors="strict")
        except UnicodeDecodeError:
            return None
        if "\x00" in decoded or "\\" in decoded:
            return None
        norm = posixpath.normpath(decoded)
        parts = [p for p in norm.split("/") if p]
        for p in parts:
            if p in (".", ".."):
                return None
            if p.lower() in BLOCKED_COMPONENTS or p.startswith("."):
                return None
        full = os.path.join(ROOT, *parts)
        real_root = os.path.realpath(ROOT)
        real = os.path.realpath(full)
        if real != real_root and not real.startswith(real_root + os.sep):
            return None
        rel_parts = os.path.relpath(real, real_root).split(os.sep)
        if any(p.lower() in BLOCKED_COMPONENTS for p in rel_parts):
            return None
        return real

    def _static(self, url_path: str, head_only: bool):
        real = self._resolve(url_path)
        if real is None:
            return self._error(404, "Not found")
        if os.path.isdir(real):
            if not url_path.endswith("/"):
                self.send_response(301)
                self.send_header("Location", url_path + "/")
                self.send_header("Content-Length", "0")
                self.send_header("Cache-Control", "no-cache")
                self.end_headers()
                return
            real = os.path.join(real, "index.html")
        if not os.path.isfile(real):
            return self._error(404, "Not found")
        ext = os.path.splitext(real)[1].lower()
        ctype = MIME_TYPES.get(ext) or mimetypes.guess_type(real)[0] or "application/octet-stream"
        try:
            size = os.path.getsize(real)
            fh = open(real, "rb")
        except OSError:
            return self._error(404, "Not found")
        with fh:
            self.send_response(200)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(size))
            self.send_header("Cache-Control", "no-cache")
            self.end_headers()
            if not head_only:
                shutil.copyfileobj(fh, self.wfile, 64 * 1024)


# --------------------------------------------------------------------------
# CLI
# --------------------------------------------------------------------------

def lan_addresses() -> list[str]:
    found: list[str] = []

    def add(ip: str) -> None:
        if ip and ip not in found and not ip.startswith(("127.", "169.254.", "0.")):
            found.append(ip)

    try:  # the interface used for the default route (no packet is sent)
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.settimeout(0.5)
        s.connect(("10.255.255.255", 1))
        add(s.getsockname()[0])
        s.close()
    except OSError:
        pass
    try:
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            add(info[4][0])
    except OSError:
        pass
    return found


def parse_args(argv=None):
    ap = argparse.ArgumentParser(
        description="PyQuest PC server: static site + real-CPython code runner.")
    ap.add_argument("--host", default=None, help="bind address (default 127.0.0.1)")
    ap.add_argument("--port", type=int, default=8765, help="port (default 8765)")
    ap.add_argument("--lan", action="store_true",
                    help="bind 0.0.0.0 so other devices (iPad) on your WLAN can connect")
    ap.add_argument("--harness", default=DEFAULT_HARNESS,
                    help="path to harness.py (for testing)")
    ap.add_argument("--open", action="store_true", help="open the browser when ready")
    return ap.parse_args(argv)


def main(argv=None) -> int:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(errors="replace")
        except Exception:
            pass
    args = parse_args(argv)
    host = args.host or ("0.0.0.0" if args.lan else "127.0.0.1")
    lan = args.lan or host not in ("127.0.0.1", "localhost", "::1")
    harness = os.path.abspath(args.harness)
    strict_hosts = host in ("127.0.0.1", "localhost", "::1")

    try:
        httpd = PyQuestServer((host, args.port), Handler,
                              harness=harness, lan=lan, strict_hosts=strict_hosts)
    except OSError as exc:
        log(f"ERROR: could not listen on {host}:{args.port}: {exc}")
        log("The port is probably in use (is PyQuest already running?).")
        log("Try another one:  --port 8766")
        return 1

    log("PyQuest server")
    log(f"  Python   : {platform.python_version()} ({sys.executable})")
    log(f"  Site dir : {ROOT}")
    if not os.path.isfile(harness):
        log(f"  WARNING  : harness not found at {harness} - code runs will fail.")
    local_url = f"http://127.0.0.1:{args.port}/"
    log(f"  This PC  : {local_url}")
    if lan:
        ips = lan_addresses()
        if host in ("0.0.0.0", ""):
            if ips:
                log("  On the iPad (same WLAN), open one of:")
                for ip in ips:
                    log(f"             http://{ip}:{args.port}/")
            else:
                log("  Could not detect a LAN address; use this PC's IP address with "
                    f"port {args.port}.")
        log("")
        log("  !! WARNING: LAN mode has NO authentication. Anyone on this network can")
        log("  !! open the site and run Python code on this PC. Only use it on a home")
        log("  !! network you trust.")
    log("  Press Ctrl+C to stop.")
    log("")

    stop_event = threading.Event()

    def reaper():
        while not stop_event.wait(5):
            httpd.registry.reap_unclaimed()

    threading.Thread(target=reaper, daemon=True).start()

    if args.open:
        threading.Timer(0.8, lambda: webbrowser.open(local_url)).start()

    def on_term(signum, frame):
        raise KeyboardInterrupt

    try:
        signal.signal(signal.SIGTERM, on_term)
        if hasattr(signal, "SIGBREAK"):
            signal.signal(signal.SIGBREAK, on_term)
    except (ValueError, OSError):
        pass

    try:
        httpd.serve_forever(poll_interval=0.25)
    except KeyboardInterrupt:
        log("\nStopping ...")
    finally:
        stop_event.set()
        httpd.registry.kill_all()
        try:
            httpd.server_close()
        except Exception:
            pass
    return 0


if __name__ == "__main__":
    sys.exit(main())
