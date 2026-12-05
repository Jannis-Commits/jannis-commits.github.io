"""PyQuest harness: the single grader used by the PC server and by Pyodide.

Contract: see learning/docs/ARCHITECTURE.md ("Harness").

    CLI:      python harness.py request.json result.json
    Pyodide:  import harness; harness.execute(request_dict)

Pure standard library, works on CPython 3.11+ and Pyodide.

Extras beyond the contract (all optional):
  * ``execute(request, emit=None)``: when *emit* is given, user output is delivered
    to ``emit(stream, text)`` (stream is "stdout" or "stderr") instead of the real
    stdout/stderr. The worker in the browser uses this for live streaming.
  * ``execute_json(text, emit=None)`` -> JSON text, handy across the JS/Python boundary.
  * request field ``interactive`` (bool, default false; only honoured in ``run`` mode, CLI/PC server): when the lines
    of ``stdin`` are used up, ``input()`` prompts on stdout and reads from the real stdin pipe (no echo).
  * ``normalize_output(text)``: the stdout normalisation used for ``check: stdout``.

Note: the (trimmed) traceback is only reported in ``result["error"]["traceback"]``; it is
NOT additionally written to stderr, so the UI can show it once.
"""

import ast
import base64
import builtins
import io
import json
import linecache
import os
import sys
import time
import traceback
import types
import warnings

USER_FILE = "main.py"
TESTS_FILE = "tests.py"
MAX_CAPTURE = 1_000_000  # characters kept in result["stdout"] / ["stderr"]
_TRUNC_NOTE = "\n[output truncated]\n"


# --------------------------------------------------------------------------- helpers

def normalize_output(text):
    """\\r\\n -> \\n, rstrip every line, strip leading/trailing blank lines."""
    if text is None:
        return ""
    text = str(text).replace("\r\n", "\n")
    lines = [ln.rstrip() for ln in text.split("\n")]
    return "\n".join(lines).strip("\n")


class _Capture:
    """File-like object: records everything written and tees it to a sink."""

    def __init__(self, name, sink):
        self.name = name  # "stdout" | "stderr"
        self._sink = sink  # callable(text) | None
        self._parts = []
        self._size = 0
        self._truncated = False
        self.encoding = "utf-8"
        self.errors = "strict"
        self.closed = False

    # -- io protocol -------------------------------------------------------
    def write(self, s):
        if not isinstance(s, str):
            raise TypeError("write() argument must be str, not %s" % type(s).__name__)
        if not s:
            return 0
        room = MAX_CAPTURE - self._size
        if room > 0:
            keep = s[:room]
            self._parts.append(keep)
            self._size += len(keep)
        if len(s) > room:
            self._truncated = True
        if self._sink is not None:
            try:
                self._sink(s)
            except Exception:
                pass
        return len(s)

    def writelines(self, lines):
        for ln in lines:
            self.write(ln)

    def flush(self):
        pass

    def isatty(self):
        return False

    def readable(self):
        return False

    def writable(self):
        return True

    def seekable(self):
        return False

    def fileno(self):
        raise io.UnsupportedOperation("fileno")

    # -- results -----------------------------------------------------------
    def getvalue(self):
        text = "".join(self._parts)
        if self._truncated:
            text += _TRUNC_NOTE
        return text


def _real_sink(stream):
    """Sink that writes to the real (original) stream, flushing at each write."""

    def sink(text):
        try:
            stream.write(text)
        except UnicodeEncodeError:
            enc = getattr(stream, "encoding", None) or "utf-8"
            stream.write(text.encode(enc, "replace").decode(enc, "replace"))
        try:
            stream.flush()
        except Exception:
            pass

    return sink


def _register_source(filename, source):
    linecache.cache[filename] = (len(source), None, source.splitlines(True), filename)


def _unregister_source(filename):
    linecache.cache.pop(filename, None)


def _format_error(exc, files=(USER_FILE,)):
    """Build the error dict with a traceback trimmed to frames of *files*."""
    frames = [fs for fs in traceback.extract_tb(exc.__traceback__) if fs.filename in files]
    parts = []
    if frames:
        parts.append("Traceback (most recent call last):\n")
        parts.extend(traceback.format_list(frames))
    parts.extend(traceback.TracebackException.from_exception(exc).format_exception_only())
    tb_text = "".join(parts)

    line = None
    if frames:
        line = frames[-1].lineno
    elif isinstance(exc, SyntaxError) and getattr(exc, "filename", None) in files:
        line = exc.lineno
    if isinstance(exc, SyntaxError):
        message = exc.msg or str(exc)
        if getattr(exc, "filename", None) in files and not frames:
            line = exc.lineno
    else:
        message = str(exc)
    return {
        "type": type(exc).__name__,
        "message": message,
        "line": line,
        "traceback": tb_text.rstrip("\n") + "\n",
    }


def _safe_relpath(name):
    name = str(name).replace("\\", "/")
    if not name or name.startswith("/") or (len(name) > 1 and name[1] == ":"):
        raise ValueError("invalid file name: %r" % name)
    parts = [p for p in name.split("/") if p not in ("", ".")]
    if not parts or ".." in parts:
        raise ValueError("invalid file name: %r" % name)
    return os.path.join(*parts)


def _write_files(files):
    for name, content in (files or {}).items():
        rel = _safe_relpath(name)
        folder = os.path.dirname(rel)
        if folder:
            os.makedirs(folder, exist_ok=True)
        if isinstance(content, bytes):
            data = content
        elif isinstance(content, dict) and "base64" in content:
            data = base64.b64decode(content["base64"])
        else:
            data = ("" if content is None else str(content)).encode("utf-8")
        with open(rel, "wb") as fh:
            fh.write(data)


def _make_input(stdin, out, live_stdin=None):
    """input() replacement: reads a line from *stdin*, echoes it like a terminal.

    With *live_stdin* (interactive run mode: the real stdin pipe), the lines of *stdin* are consumed first;
    once they are used up the prompt is written to stdout (flushed by the sink) and a line is read from
    *live_stdin*. That line is not echoed: the UI echoes what the learner typed. EOF raises EOFError.
    """

    def _input(prompt=""):
        if prompt is not None and str(prompt) != "":
            out.write(str(prompt))
        line = stdin.readline()
        if line == "":
            if live_stdin is None:
                raise EOFError("EOF when reading a line")
            line = live_stdin.readline()
            if line == "":
                raise EOFError("EOF when reading a line")
            return line.rstrip("\n").rstrip("\r")
        line = line.rstrip("\n").rstrip("\r")
        out.write(line + "\n")
        return line

    return _input


def _close_figures():
    plt = sys.modules.get("matplotlib.pyplot")
    if plt is not None:
        try:
            plt.close("all")
        except Exception:
            pass


def _capture_figures():
    """Return base64 PNGs of all open matplotlib figures, then close them.

    Called after the tests ran, so ``plt.gcf()`` etc. inside tests still see the learner's figures.
    """
    plt = sys.modules.get("matplotlib.pyplot")
    figures = []
    if plt is None:
        return figures
    try:
        for num in list(plt.get_fignums()):
            try:
                fig = plt.figure(num)
                buf = io.BytesIO()
                fig.savefig(buf, format="png", dpi=100, bbox_inches="tight")
                figures.append(base64.b64encode(buf.getvalue()).decode("ascii"))
            except Exception:
                pass
    finally:
        _close_figures()
    return figures


def _install_main_module(as_main):
    """Register the learner's code as a real module in ``sys.modules`` (``__main__``, or ``main``).

    Libraries such as ursina look up ``sys.modules['__main__'].update``; pickle and dataclasses need the
    module to exist, too. The module's ``__dict__`` IS the learner's globals dict.
    Returns (module, restore) where restore() puts the previous entry back.
    """
    name = "__main__" if as_main else "main"
    mod = types.ModuleType(name)
    mod.__file__ = USER_FILE
    mod.__builtins__ = builtins
    missing = object()
    previous = sys.modules.get(name, missing)
    sys.modules[name] = mod

    def restore():
        if sys.modules.get(name) is mod:
            if previous is missing:
                sys.modules.pop(name, None)
            else:
                sys.modules[name] = previous
        elif previous is not missing and name not in sys.modules:
            sys.modules[name] = previous

    return mod, restore


# --------------------------------------------------------------------------- tests

def _assert_sources(source):
    """Map line number -> source text of the (possibly multi-line) assert statement."""
    mapping = {}
    try:
        tree = ast.parse(source)
    except SyntaxError:
        return mapping
    for node in ast.walk(tree):
        if isinstance(node, ast.Assert):
            seg = ast.get_source_segment(source, node)
            if seg is None:
                continue
            seg = " ".join(seg.split())
            end = getattr(node, "end_lineno", None) or node.lineno
            for ln in range(node.lineno, end + 1):
                mapping[ln] = seg
    return mapping


def _assertion_message(exc, assert_map):
    msg = str(exc)
    if msg:
        return msg
    frames = [
        fs for fs in traceback.extract_tb(exc.__traceback__)
        if fs.filename in (TESTS_FILE, USER_FILE)
    ]
    if frames:
        last = frames[-1]
        if last.filename == TESTS_FILE and last.lineno in assert_map:
            return assert_map[last.lineno]
        text = linecache.getline(last.filename, last.lineno).strip()
        if text:
            return text
    return "AssertionError"


def _run_tests(tests_src, user_globals, output, results):
    """Execute the test source, then every test_* function it defines."""
    _register_source(TESTS_FILE, tests_src)
    assert_map = _assert_sources(tests_src)
    sink = _Capture("stdout", None)  # prints made by tests are discarded
    saved = sys.stdout, sys.stderr
    sys.stdout = sys.stderr = sink
    try:
        ns = dict(user_globals)
        ns["OUTPUT"] = output
        ns["__name__"] = "tests"
        try:
            code = compile(tests_src, TESTS_FILE, "exec", dont_inherit=True)
            exec(code, ns)
        except BaseException as exc:  # noqa: BLE001
            if isinstance(exc, SyntaxError):
                desc = "SyntaxError in tests: %s (line %s)" % (exc.msg, exc.lineno)
            else:
                desc = "%s: %s" % (type(exc).__name__, exc)
            results.append({"name": "(setup)", "passed": False, "message": desc})
            return
        tests = []
        for name, obj in ns.items():
            if not name.startswith("test_") or not callable(obj):
                continue
            code_obj = getattr(obj, "__code__", None)
            if code_obj is None or code_obj.co_filename != TESTS_FILE:
                continue
            tests.append((code_obj.co_firstlineno, name, obj))
        tests.sort(key=lambda t: t[0])
        for _line, name, fn in tests:
            try:
                fn()
                results.append({"name": name, "passed": True, "message": ""})
            except AssertionError as exc:
                results.append({
                    "name": name, "passed": False,
                    "message": _assertion_message(exc, assert_map),
                })
            except BaseException as exc:  # noqa: BLE001
                if isinstance(exc, (KeyboardInterrupt, GeneratorExit)):
                    raise
                results.append({
                    "name": name, "passed": False,
                    "message": "%s: %s" % (type(exc).__name__, exc),
                })
    finally:
        sys.stdout, sys.stderr = saved
        _unregister_source(TESTS_FILE)


# --------------------------------------------------------------------------- main run

def _run_user_code(request, result, emit, module):
    code = request.get("code")
    code = "" if code is None else str(code)
    stdin_text = request.get("stdin") or ""

    if emit is not None:
        out_sink = lambda t: emit("stdout", t)  # noqa: E731
        err_sink = lambda t: emit("stderr", t)  # noqa: E731
    else:
        out_sink = _real_sink(sys.__stdout__ if sys.__stdout__ is not None else sys.stdout)
        err_sink = _real_sink(sys.__stderr__ if sys.__stderr__ is not None else sys.stderr)
        # if a host replaced sys.stdout (e.g. Pyodide), prefer the current one
        if sys.stdout is not sys.__stdout__ and not isinstance(sys.stdout, _Capture):
            out_sink = _real_sink(sys.stdout)
        if sys.stderr is not sys.__stderr__ and not isinstance(sys.stderr, _Capture):
            err_sink = _real_sink(sys.stderr)

    out = _Capture("stdout", out_sink)
    err = _Capture("stderr", err_sink)

    saved = {
        "stdout": sys.stdout, "stderr": sys.stderr, "stdin": sys.stdin,
        "input": builtins.input, "argv": sys.argv, "path": list(sys.path),
        "modules": set(sys.modules),
    }
    cwd = os.getcwd()
    user_globals = module.__dict__
    user_error = None
    _register_source(USER_FILE, code)
    try:
        os.environ.setdefault("MPLBACKEND", "Agg")
        os.environ.setdefault("PYGAME_HIDE_SUPPORT_PROMPT", "1")
        _write_files(request.get("files"))
        sys.stdout, sys.stderr = out, err
        sys.stdin = io.StringIO(stdin_text)
        live_stdin = None
        if request.get("interactive") is True and (request.get("mode") or "run") == "run":
            live_stdin = saved["stdin"]  # the real stdin pipe of the process (PC server only)
        builtins.input = _make_input(sys.stdin, out, live_stdin)
        sys.argv = [USER_FILE]
        if cwd not in sys.path:
            sys.path.insert(0, cwd)

        with warnings.catch_warnings():
            warnings.filterwarnings("ignore", message=".*non-interactive.*")
            try:
                compiled = compile(code, USER_FILE, "exec", dont_inherit=True)
                exec(compiled, user_globals)
            except SystemExit as exc:
                if exc.code not in (None, 0):
                    if isinstance(exc.code, str):
                        err.write(exc.code + "\n")
                    user_error = {
                        "type": "SystemExit", "message": str(exc.code),
                        "line": None,
                        "traceback": "SystemExit: %s\n" % (exc.code,),
                    }
                    frames = [f for f in traceback.extract_tb(exc.__traceback__)
                              if f.filename == USER_FILE]
                    if frames:
                        user_error["line"] = frames[-1].lineno
            except BaseException as exc:  # noqa: BLE001
                user_error = _format_error(exc)
    finally:
        sys.stdout, sys.stderr, sys.stdin = saved["stdout"], saved["stderr"], saved["stdin"]
        builtins.input = saved["input"]
        sys.argv = saved["argv"]
        sys.path[:] = saved["path"]
        # forget modules the user imported from cwd (files written for this run)
        for name in set(sys.modules) - saved["modules"]:
            if sys.modules.get(name) is module:
                continue  # restored by _execute after the tests
            mod_file = getattr(sys.modules.get(name), "__file__", None)
            try:
                if mod_file and os.path.abspath(mod_file).startswith(os.path.abspath(cwd) + os.sep):
                    del sys.modules[name]
            except Exception:
                pass
        _unregister_source(USER_FILE)
        result["stdout"] = out.getvalue()
        result["stderr"] = err.getvalue()
    return user_globals, user_error


def _execute(request, result, emit):
    mode = request.get("mode") or "run"
    check = request.get("check") or "none"
    as_main = request.get("as_main", True)
    as_main = True if as_main is None else bool(as_main)

    module, restore_main = _install_main_module(as_main)
    try:
        user_globals, user_error = _run_user_code(request, result, emit, module)
        result["error"] = user_error

        ok = user_error is None
        if mode == "check" and ok:
            if check == "stdout":
                expected = request.get("expected")
                if expected is not None:
                    ok = normalize_output(result["stdout"]) == normalize_output(expected)
            elif check == "tests":
                tests_src = str(request.get("tests") or "")
                _run_tests(tests_src, user_globals, result["stdout"], result["tests"])
                ok = len(result["tests"]) >= 1 and all(t["passed"] for t in result["tests"])
            # manual / none: like run
        result["ok"] = bool(ok)
        # figures are rendered after the tests (so tests can inspect plt.gcf()), then closed
        result["figures"] = _capture_figures()
    finally:
        restore_main()
        _close_figures()


def execute(request, emit=None):
    """Run *request* (dict) and return the result dict. Never raises."""
    t0 = time.perf_counter()
    result = {
        "ok": False, "stdout": "", "stderr": "", "error": None,
        "tests": [], "figures": [], "duration_ms": 0,
    }
    try:
        if not isinstance(request, dict):
            raise TypeError("request must be a dict")
        _execute(request, result, emit)
    except BaseException as exc:  # noqa: BLE001 (harness bug or ^C)
        result["ok"] = False
        result["error"] = {
            "type": "HarnessError",
            "message": "%s: %s" % (type(exc).__name__, exc),
            "line": None,
            "traceback": "".join(traceback.format_exception(type(exc), exc, exc.__traceback__)),
        }
    result["duration_ms"] = int(round((time.perf_counter() - t0) * 1000))
    return result


def execute_json(request_json, emit=None):
    """JSON text in, JSON text out. Never raises."""
    try:
        request = json.loads(request_json)
    except Exception as exc:  # noqa: BLE001
        return json.dumps({
            "ok": False, "stdout": "", "stderr": "",
            "error": {"type": "HarnessError", "message": "bad request: %s" % exc,
                      "line": None, "traceback": ""},
            "tests": [], "figures": [], "duration_ms": 0,
        })
    return json.dumps(execute(request, emit=emit))


# --------------------------------------------------------------------------- CLI

def main(argv):
    if len(argv) != 3:
        sys.stderr.write("usage: python harness.py request.json result.json\n")
        return 2
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(errors="replace")
        except Exception:
            pass
    try:
        with open(argv[1], "r", encoding="utf-8") as fh:
            request = json.load(fh)
    except Exception as exc:  # noqa: BLE001
        request = None
        result = {
            "ok": False, "stdout": "", "stderr": "",
            "error": {"type": "HarnessError", "message": "cannot read request: %s" % exc,
                      "line": None, "traceback": ""},
            "tests": [], "figures": [], "duration_ms": 0,
        }
    if request is not None:
        result = execute(request)
    with open(argv[2], "w", encoding="utf-8") as fh:
        json.dump(result, fh)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
