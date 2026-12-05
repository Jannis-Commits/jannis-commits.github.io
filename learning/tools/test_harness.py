#!/usr/bin/env python3
"""Tests for js/runtime/harness.py (unittest, no third-party deps).

    python tools/test_harness.py            # from the learning/ folder (or anywhere)
    python tools/test_harness.py -v
"""

import importlib.util
import json
import os
import subprocess
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
HARNESS_PATH = os.path.normpath(os.path.join(HERE, "..", "js", "runtime", "harness.py"))

spec = importlib.util.spec_from_file_location("pyquest_harness", HARNESS_PATH)
harness = importlib.util.module_from_spec(spec)
spec.loader.exec_module(harness)


def run(code, **kw):
    req = {"mode": "run", "code": code}
    req.update(kw)
    return harness.execute(req)


def check(code, **kw):
    req = {"mode": "check", "code": code}
    req.update(kw)
    return harness.execute(req)


class TestRun(unittest.TestCase):
    def setUp(self):
        self._cwd = os.getcwd()
        self._tmp = tempfile.TemporaryDirectory()
        os.chdir(self._tmp.name)

    def tearDown(self):
        os.chdir(self._cwd)
        self._tmp.cleanup()

    def test_result_shape(self):
        r = run("print('hi')")
        self.assertEqual(set(r), {"ok", "stdout", "stderr", "error", "tests", "figures", "duration_ms"})
        self.assertTrue(r["ok"])
        self.assertEqual(r["stdout"], "hi\n")
        self.assertEqual(r["stderr"], "")
        self.assertIsNone(r["error"])
        self.assertEqual(r["tests"], [])
        self.assertEqual(r["figures"], [])
        self.assertIsInstance(r["duration_ms"], int)
        json.dumps(r)

    def test_stderr_captured(self):
        r = run("import sys\nprint('e', file=sys.stderr)\nprint('o')")
        self.assertEqual(r["stdout"], "o\n")
        self.assertEqual(r["stderr"], "e\n")
        self.assertTrue(r["ok"])

    def test_input_echo(self):
        r = run("name = input('Name: ')\nage = input()\nprint(name, age)", stdin="Ada\n36\n")
        self.assertEqual(r["stdout"], "Name: Ada\n36\nAda 36\n")
        self.assertTrue(r["ok"])

    def test_input_without_trailing_newline_and_crlf(self):
        r = run("print(repr(input()), repr(input()))", stdin="a\r\nb")
        self.assertEqual(r["stdout"], "a\nb\n'a' 'b'\n")

    def test_input_eof(self):
        r = run("input()\ninput()", stdin="one\n")
        self.assertFalse(r["ok"])
        self.assertEqual(r["error"]["type"], "EOFError")
        self.assertEqual(r["error"]["line"], 2)

    def test_sys_stdin_replaced(self):
        r = run("import sys\nprint(sys.stdin.read().upper())", stdin="abc")
        self.assertEqual(r["stdout"].strip(), "ABC")

    def test_input_restored(self):
        import builtins
        before = builtins.input
        run("input()", stdin="x")
        self.assertIs(builtins.input, before)

    def test_runtime_error_line_and_trimmed_traceback(self):
        code = "def f(x):\n    return 1 / x\n\nprint('start')\nf(0)\n"
        r = run(code)
        self.assertFalse(r["ok"])
        self.assertEqual(r["stdout"], "start\n")
        err = r["error"]
        self.assertEqual(err["type"], "ZeroDivisionError")
        self.assertEqual(err["line"], 2)
        self.assertIn("division by zero", err["message"])
        tb = err["traceback"]
        self.assertTrue(tb.startswith("Traceback (most recent call last):"))
        self.assertIn('File "main.py", line 5, in <module>', tb)
        self.assertIn('File "main.py", line 2, in f', tb)
        self.assertIn("return 1 / x", tb)
        self.assertIn("ZeroDivisionError", tb)
        self.assertNotIn("harness.py", tb)
        self.assertNotIn("<frozen", tb)

    def test_error_inside_library_reports_user_line(self):
        r = run("import json\n\njson.loads('{bad')\n")
        self.assertEqual(r["error"]["type"], "JSONDecodeError")
        self.assertEqual(r["error"]["line"], 3)
        self.assertNotIn("decoder.py", r["error"]["traceback"])

    def test_name_error(self):
        r = run("x = 1\nprint(y)")
        self.assertEqual(r["error"]["type"], "NameError")
        self.assertEqual(r["error"]["line"], 2)
        self.assertIn("'y'", r["error"]["message"])

    def test_syntax_error(self):
        r = run("print('a')\nx = (1,\nprint('b'\n")
        self.assertFalse(r["ok"])
        self.assertEqual(r["stdout"], "")  # nothing runs
        self.assertEqual(r["error"]["type"], "SyntaxError")
        self.assertIsInstance(r["error"]["line"], int)
        self.assertNotIn("(main.py", r["error"]["message"])
        self.assertIn("main.py", r["error"]["traceback"])

    def test_indentation_error_line(self):
        r = run("if True:\nprint('x')\n")
        self.assertEqual(r["error"]["type"], "IndentationError")
        self.assertEqual(r["error"]["line"], 2)

    def test_partial_output_before_error_is_kept(self):
        r = run("print('a')\nprint('b')\nraise ValueError('boom')")
        self.assertEqual(r["stdout"], "a\nb\n")
        self.assertEqual(r["error"]["message"], "boom")
        self.assertEqual(r["error"]["line"], 3)

    def test_system_exit(self):
        r = run("import sys\nprint('x')\nsys.exit(0)")
        self.assertTrue(r["ok"])
        r = run("import sys\nsys.exit(3)")
        self.assertFalse(r["ok"])
        self.assertEqual(r["error"]["type"], "SystemExit")
        r = run("raise SystemExit('bye')")
        self.assertEqual(r["stderr"], "bye\n")
        self.assertFalse(r["ok"])

    def test_name_main(self):
        r = run("print(__name__)")
        self.assertEqual(r["stdout"], "__main__\n")
        r = run("print(__name__)\nif __name__ == '__main__':\n    print('main!')", as_main=False)
        self.assertEqual(r["stdout"], "main\n")

    def test_fresh_namespace(self):
        run("leaky = 123")
        r = run("print('leaky' in globals())")
        self.assertEqual(r["stdout"], "False\n")

    def test_files_written_to_cwd(self):
        r = run("print(open('data.txt').read())\nimport mymod\nprint(mymod.X)",
                files={"data.txt": "hello", "mymod.py": "X = 42"})
        self.assertTrue(r["ok"], r["error"])
        self.assertEqual(r["stdout"], "hello\n42\n")
        self.assertNotIn("mymod", sys.modules)  # forgotten after the run

    def test_files_subdir_and_traversal(self):
        r = run("print(open('sub/a.txt').read())", files={"sub/a.txt": "A"})
        self.assertEqual(r["stdout"], "A\n")
        r = run("print(1)", files={"../evil.txt": "x"})
        self.assertEqual(r["error"]["type"], "HarnessError")
        self.assertFalse(os.path.exists(os.path.join(self._tmp.name, "..", "evil.txt")))

    def test_user_writes_file(self):
        r = run("open('out.txt', 'w').write('z')\nprint(open('out.txt').read())")
        self.assertEqual(r["stdout"], "z\n")

    def test_emit_streaming(self):
        events = []
        r = harness.execute({"mode": "run", "code": "import sys\nprint('a', end='')\nprint('b', file=sys.stderr)"},
                            emit=lambda s, t: events.append((s, t)))
        self.assertEqual("".join(t for s, t in events if s == "stdout"), "a")
        self.assertEqual("".join(t for s, t in events if s == "stderr"), "b\n")
        self.assertEqual(events[0], ("stdout", "a"))
        self.assertEqual(r["stdout"], "a")

    def test_tee_to_real_streams_cli(self):
        # In the CLI the user output must appear live on the real stdout/stderr.
        with tempfile.TemporaryDirectory() as d:
            rq, rs = os.path.join(d, "request.json"), os.path.join(d, "result.json")
            with open(rq, "w") as fh:
                json.dump({"mode": "run", "code": "import sys\nprint('out1')\nprint('err1', file=sys.stderr)\nprint('héllo ✓')"}, fh)
            env = dict(os.environ, PYTHONIOENCODING="utf-8")
            p = subprocess.run([sys.executable, HARNESS_PATH, rq, rs], cwd=d, env=env,
                               capture_output=True, text=True, encoding="utf-8", timeout=60)
            self.assertEqual(p.returncode, 0, p.stderr)
            self.assertEqual(p.stdout, "out1\nhéllo ✓\n")
            self.assertEqual(p.stderr, "err1\n")
            with open(rs, encoding="utf-8") as fh:
                res = json.load(fh)
            self.assertEqual(res["stdout"], "out1\nhéllo ✓\n")
            self.assertTrue(res["ok"])

    def test_cli_bad_request_still_writes_result(self):
        with tempfile.TemporaryDirectory() as d:
            rq, rs = os.path.join(d, "request.json"), os.path.join(d, "result.json")
            with open(rq, "w") as fh:
                fh.write("{not json")
            p = subprocess.run([sys.executable, HARNESS_PATH, rq, rs], cwd=d, capture_output=True, text=True)
            self.assertEqual(p.returncode, 0)
            with open(rs) as fh:
                res = json.load(fh)
            self.assertEqual(res["error"]["type"], "HarnessError")

    def test_cli_usage(self):
        p = subprocess.run([sys.executable, HARNESS_PATH], capture_output=True, text=True)
        self.assertEqual(p.returncode, 2)

    def test_never_raises(self):
        r = harness.execute(None)
        self.assertFalse(r["ok"])
        self.assertEqual(r["error"]["type"], "HarnessError")
        r = harness.execute({"mode": "check", "check": "tests", "code": "x=1", "tests": 5})
        self.assertFalse(r["ok"])
        r = harness.execute({"mode": "run", "code": None})
        self.assertTrue(r["ok"])
        self.assertEqual(json.loads(harness.execute_json("{oops"))["error"]["type"], "HarnessError")
        self.assertTrue(json.loads(harness.execute_json('{"code": "print(1)"}'))["ok"])

    def test_recursion_error_is_trimmed(self):
        r = run("def f():\n    f()\nf()")
        self.assertEqual(r["error"]["type"], "RecursionError")
        self.assertLess(len(r["error"]["traceback"]), 3000)

    def test_output_cap(self):
        r = run("print('x' * 2_000_000)")
        self.assertLess(len(r["stdout"]), 1_100_000)
        self.assertIn("[output truncated]", r["stdout"])

    def test_keyboard_interrupt_and_base_exceptions(self):
        r = run("raise KeyboardInterrupt")
        self.assertFalse(r["ok"])
        self.assertEqual(r["error"]["type"], "KeyboardInterrupt")

    def test_sys_state_restored(self):
        out, err, inp = sys.stdout, sys.stderr, sys.stdin
        path = list(sys.path)
        run("import sys\nsys.stdout = None\nsys.path.append('/nope')")
        self.assertIs(sys.stdout, out)
        self.assertIs(sys.stderr, err)
        self.assertIs(sys.stdin, inp)
        self.assertEqual(sys.path, path)


class TestCheckStdout(unittest.TestCase):
    def test_pass(self):
        r = check("print('Hello')", check="stdout", expected="Hello\n")
        self.assertTrue(r["ok"])

    def test_normalization(self):
        r = check("print('\\n\\na  \\nb\\t\\n\\n')", check="stdout", expected="a\r\nb\r\n\r\n")
        self.assertTrue(r["ok"], r["stdout"])
        self.assertEqual(harness.normalize_output("\r\n x \r\n  \r\ny  \n\n"), " x\n\ny")

    def test_leading_indent_matters(self):
        r = check("print('  a')", check="stdout", expected="a")
        self.assertFalse(r["ok"])

    def test_fail(self):
        r = check("print('Hello')", check="stdout", expected="Hallo")
        self.assertFalse(r["ok"])
        self.assertIsNone(r["error"])
        self.assertEqual(r["stdout"], "Hello\n")

    def test_error_fails(self):
        r = check("print('Hello')\n1/0", check="stdout", expected="Hello")
        self.assertFalse(r["ok"])
        self.assertEqual(r["error"]["type"], "ZeroDivisionError")

    def test_with_stdin(self):
        r = check("n = input('? ')\nprint(n.upper())", check="stdout", stdin="bob\n", expected="? bob\nBOB")
        self.assertTrue(r["ok"])

    def test_empty_expected(self):
        self.assertTrue(check("pass", check="stdout", expected="")["ok"])
        self.assertFalse(check("print(1)", check="stdout", expected="")["ok"])


class TestCheckTests(unittest.TestCase):
    TESTS = (
        "def test_add():\n"
        "    assert add(2, 3) == 5\n"
        "\n"
        "def test_negative():\n"
        "    assert add(-1, 1) == 0, 'add should handle negatives'\n"
        "\n"
        "def test_wrong():\n"
        "    assert add(1, 1) == 3\n"
        "\n"
        "def test_type():\n"
        "    add('a', 1)\n"
        "\n"
        "def helper():\n"
        "    raise RuntimeError('not a test')\n"
    )

    def test_mixed_results_in_definition_order(self):
        r = check("def add(a, b):\n    return a + b\n", check="tests", tests=self.TESTS)
        self.assertFalse(r["ok"])
        self.assertIsNone(r["error"])
        names = [t["name"] for t in r["tests"]]
        self.assertEqual(names, ["test_add", "test_negative", "test_wrong", "test_type"])
        by = {t["name"]: t for t in r["tests"]}
        self.assertTrue(by["test_add"]["passed"])
        self.assertTrue(by["test_negative"]["passed"])
        self.assertFalse(by["test_wrong"]["passed"])
        self.assertEqual(by["test_wrong"]["message"], "assert add(1, 1) == 3")
        self.assertFalse(by["test_type"]["passed"])
        self.assertTrue(by["test_type"]["message"].startswith("TypeError: "), by["test_type"]["message"])

    def test_explicit_assert_message(self):
        r = check("def add(a, b):\n    return 0\n", check="tests",
                  tests="def test_x():\n    assert add(1, 1) == 2, 'sum is wrong'\n")
        self.assertEqual(r["tests"][0]["message"], "sum is wrong")

    def test_multiline_assert_source(self):
        r = check("x = 1", check="tests",
                  tests="def test_x():\n    assert (\n        x ==\n        2\n    )\n")
        self.assertEqual(r["tests"][0]["message"], "assert ( x == 2 )")

    def test_all_pass(self):
        r = check("def add(a, b):\n    return a + b\n", check="tests",
                  tests="def test_a():\n    assert add(1, 2) == 3\n\ndef test_b():\n    assert add(0, 0) == 0\n")
        self.assertTrue(r["ok"])
        self.assertEqual([t["passed"] for t in r["tests"]], [True, True])

    def test_output_variable(self):
        r = check("print('Hello there')", check="tests",
                  tests="def test_out():\n    assert OUTPUT == 'Hello there\\n'\n\n"
                        "def test_has():\n    assert 'Hello' in OUTPUT\n")
        self.assertTrue(r["ok"], r["tests"])

    def test_user_globals_visible_and_copied(self):
        r = check("score = 10\n", check="tests",
                  tests="def test_a():\n    global score\n    assert score == 10\n    score = 99\n\n"
                        "def test_b():\n    assert score == 99\n")
        self.assertTrue(r["ok"], r["tests"])

    def test_user_test_prefixed_functions_are_not_run(self):
        r = check("def test_user():\n    raise RuntimeError('mine')\n", check="tests",
                  tests="def test_real():\n    assert True\n")
        self.assertTrue(r["ok"])
        self.assertEqual([t["name"] for t in r["tests"]], ["test_real"])

    def test_user_error_skips_tests(self):
        r = check("1/0", check="tests", tests="def test_a():\n    assert True\n")
        self.assertFalse(r["ok"])
        self.assertEqual(r["tests"], [])
        self.assertEqual(r["error"]["type"], "ZeroDivisionError")

    def test_zero_tests_is_not_ok(self):
        r = check("x = 1", check="tests", tests="y = 2\n")
        self.assertFalse(r["ok"])
        r = check("x = 1", check="tests", tests=None)
        self.assertFalse(r["ok"])

    def test_broken_tests_source(self):
        r = check("x = 1", check="tests", tests="def test_a(:\n")
        self.assertFalse(r["ok"])
        self.assertFalse(r["tests"][0]["passed"])
        r = check("x = 1", check="tests", tests="boom = undefined_name\n")
        self.assertFalse(r["ok"])
        self.assertIn("NameError", r["tests"][0]["message"])

    def test_tests_print_is_discarded(self):
        r = check("print('user')", check="tests", tests="def test_a():\n    print('noise')\n    assert True\n")
        self.assertEqual(r["stdout"], "user\n")

    def test_tests_stdout_restored(self):
        out = sys.stdout
        check("x=1", check="tests", tests="def test_a():\n    assert True\n")
        self.assertIs(sys.stdout, out)


class TestCheckOther(unittest.TestCase):
    def test_manual_and_none_like_run(self):
        self.assertTrue(check("print(1)", check="manual")["ok"])
        self.assertTrue(check("print(1)", check="none")["ok"])
        self.assertFalse(check("1/0", check="manual")["ok"])

    def test_run_mode_ignores_expected(self):
        self.assertTrue(run("print(1)", check="stdout", expected="nope")["ok"])


class TestMainModule(unittest.TestCase):
    """The learner's code runs as a real module registered in sys.modules."""

    PROBE = (
        "import sys\n"
        "m = sys.modules[__name__]\n"
        "print(m.__name__, m.__dict__ is globals(), m.__file__)\n"
        "x = 5\n"
        "print(m.x)\n"
    )

    def test_main_module_is_learner_module(self):
        before = sys.modules.get("__main__")
        r = run(self.PROBE)
        self.assertTrue(r["ok"], r["error"])
        self.assertEqual(r["stdout"], "__main__ True main.py\n5\n")
        self.assertIs(sys.modules.get("__main__"), before)  # restored afterwards

    def test_main_module_when_not_as_main(self):
        self.assertNotIn("main", sys.modules)
        r = run(self.PROBE, as_main=False)
        self.assertTrue(r["ok"], r["error"])
        self.assertEqual(r["stdout"], "main True main.py\n5\n")
        self.assertNotIn("main", sys.modules)

    def test_main_module_restored_after_error(self):
        before = sys.modules.get("__main__")
        run("raise RuntimeError('x')")
        self.assertIs(sys.modules.get("__main__"), before)

    def test_library_style_lookup_of_main_attributes(self):
        # what ursina does: sys.modules['__main__'].update / .input
        code = ("import sys\n"
                "def update():\n    return 'upd'\n"
                "print(getattr(sys.modules['__main__'], 'update')())\n")
        r = run(code)
        self.assertEqual(r["stdout"], "upd\n")

    def test_pickle_and_dataclass_work(self):
        code = ("import pickle\nfrom dataclasses import dataclass\n"
                "@dataclass\nclass P:\n    x: int\n"
                "print(pickle.loads(pickle.dumps(P(3))))\n")
        r = run(code)
        self.assertTrue(r["ok"], r["error"])
        self.assertEqual(r["stdout"], "P(x=3)\n")

    def test_tests_still_see_learner_globals_and_module(self):
        tests = ("import sys\n"
                 "def test_globals():\n    assert score == 7\n"
                 "def test_module():\n    assert sys.modules['__main__'].score == 7\n")
        r = check("score = 7\n", check="tests", tests=tests)
        self.assertTrue(r["ok"], r["tests"])

    def test_tests_see_module_when_not_as_main(self):
        tests = ("import sys\n"
                 "def test_module():\n    assert sys.modules['main'].score == 7\n")
        r = check("score = 7\n", check="tests", tests=tests, as_main=False)
        self.assertTrue(r["ok"], r["tests"])
        self.assertNotIn("main", sys.modules)


class TestPygameBanner(unittest.TestCase):
    def test_banner_env_var_set_by_harness(self):
        # In a clean subprocess (CLI, like the server): the var is not set by the parent, the harness sets it.
        with tempfile.TemporaryDirectory() as d:
            rq, rs = os.path.join(d, "request.json"), os.path.join(d, "result.json")
            with open(rq, "w") as fh:
                json.dump({"mode": "run", "code": "import os\nprint(os.environ.get('PYGAME_HIDE_SUPPORT_PROMPT'))"}, fh)
            env = {k: v for k, v in os.environ.items() if k != "PYGAME_HIDE_SUPPORT_PROMPT"}
            p = subprocess.run([sys.executable, HARNESS_PATH, rq, rs], cwd=d, env=env,
                               capture_output=True, text=True, timeout=60)
            self.assertEqual(p.stdout, "1\n", p.stderr)

    def test_banner_env_var_not_overridden(self):
        with tempfile.TemporaryDirectory() as d:
            rq, rs = os.path.join(d, "request.json"), os.path.join(d, "result.json")
            with open(rq, "w") as fh:
                json.dump({"mode": "run", "code": "import os\nprint(os.environ.get('PYGAME_HIDE_SUPPORT_PROMPT'))"}, fh)
            env = dict(os.environ, PYGAME_HIDE_SUPPORT_PROMPT="0")
            p = subprocess.run([sys.executable, HARNESS_PATH, rq, rs], cwd=d, env=env,
                               capture_output=True, text=True, timeout=60)
            self.assertEqual(p.stdout, "0\n", p.stderr)

    def test_server_passes_banner_env_var(self):
        with open(os.path.join(HERE, "..", "server", "pyquest_server.py"), encoding="utf-8") as fh:
            src = fh.read()
        self.assertIn('env["PYGAME_HIDE_SUPPORT_PROMPT"] = "1"', src)


class TestMatplotlib(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        try:
            import matplotlib  # noqa: F401
            cls.have = True
        except Exception:
            cls.have = False

    def test_figures_captured(self):
        if not self.have:
            self.skipTest("matplotlib not installed")
        code = ("import matplotlib.pyplot as plt\n"
                "plt.plot([1, 2, 3])\nplt.figure()\nplt.bar([1, 2], [3, 4])\nplt.show()\n")
        r = run(code)
        self.assertTrue(r["ok"], r["error"])
        self.assertEqual(len(r["figures"]), 2)
        import base64
        self.assertTrue(base64.b64decode(r["figures"][0]).startswith(b"\x89PNG"))
        self.assertEqual(r["stderr"], "")
        # figures were closed
        import matplotlib.pyplot as plt
        self.assertEqual(plt.get_fignums(), [])
        r2 = run("import matplotlib.pyplot as plt\nprint(len(plt.get_fignums()))")
        self.assertEqual(r2["stdout"], "0\n")
        self.assertEqual(r2["figures"], [])

    def test_tests_can_read_gcf(self):
        if not self.have:
            self.skipTest("matplotlib not installed")
        code = ("import matplotlib.pyplot as plt\n"
                "plt.plot([1, 2, 3])\nplt.title('Scores')\nplt.xlabel('day')\n")
        tests = ("import matplotlib.pyplot as plt\n"
                 "def test_axes():\n"
                 "    ax = plt.gcf().axes\n"
                 "    assert len(ax) == 1, 'expected one axes'\n"
                 "    assert ax[0].get_title() == 'Scores'\n"
                 "    assert len(ax[0].lines) == 1\n")
        r = check(code, check="tests", tests=tests)
        self.assertTrue(r["ok"], r["tests"])
        # figures are captured after the tests, then closed
        self.assertEqual(len(r["figures"]), 1)
        import matplotlib.pyplot as plt
        self.assertEqual(plt.get_fignums(), [])

    def test_failing_test_still_returns_figures(self):
        if not self.have:
            self.skipTest("matplotlib not installed")
        r = check("import matplotlib.pyplot as plt\nplt.plot([1])\n", check="tests",
                  tests="def test_x():\n    assert False, 'nope'\n")
        self.assertFalse(r["ok"])
        self.assertEqual(len(r["figures"]), 1)

    def test_figures_closed_after_user_error(self):
        if not self.have:
            self.skipTest("matplotlib not installed")
        r = run("import matplotlib.pyplot as plt\nplt.plot([1])\n1/0\n")
        self.assertEqual(r["error"]["type"], "ZeroDivisionError")
        self.assertEqual(len(r["figures"]), 1)
        import matplotlib.pyplot as plt
        self.assertEqual(plt.get_fignums(), [])

    def test_backend_default_agg(self):
        if not self.have:
            self.skipTest("matplotlib not installed")
        r = run("import matplotlib\nprint(matplotlib.get_backend().lower())")
        self.assertEqual(r["stdout"].strip(), "agg")

    def test_no_matplotlib_no_figures(self):
        self.assertEqual(run("print(1)")["figures"], [])


class TestInteractive(unittest.TestCase):
    """CLI runs with a real stdin pipe: `interactive: true` makes input() read further lines from it."""

    def _cli(self, request, stdin_text, timeout=20):
        with tempfile.TemporaryDirectory() as tmp:
            req_path = os.path.join(tmp, "request.json")
            res_path = os.path.join(tmp, "result.json")
            with open(req_path, "w", encoding="utf-8") as fh:
                json.dump(request, fh)
            proc = subprocess.run(
                [sys.executable, HARNESS_PATH, "request.json", "result.json"], cwd=tmp,
                input=stdin_text.encode("utf-8"), stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=timeout)
            with open(res_path, "r", encoding="utf-8") as fh:
                result = json.load(fh)
        return proc, result

    def test_reads_from_pipe_after_stdin_box(self):
        code = "a = input('A? ')\nb = input('B? ')\nc = input('C? ')\nprint(a, b, c)\n"
        proc, res = self._cli({"mode": "run", "code": code, "stdin": "box1\n", "interactive": True}, "pipe2\npipe3\n")
        self.assertTrue(res["ok"], res)
        out = proc.stdout.decode()
        # first answer is echoed (from the stdin box), the piped ones are NOT echoed (the UI does that)
        self.assertEqual(out, "A? box1\nB? C? box1 pipe2 pipe3\n")
        self.assertEqual(res["stdout"], out)

    def test_prompt_is_flushed_before_waiting(self):
        # send nothing yet: the prompt must reach stdout while the program is blocked in input()
        with tempfile.TemporaryDirectory() as tmp:
            with open(os.path.join(tmp, "request.json"), "w", encoding="utf-8") as fh:
                json.dump({"mode": "run", "code": "print(input('Name? '))", "interactive": True}, fh)
            proc = subprocess.Popen([sys.executable, HARNESS_PATH, "request.json", "result.json"], cwd=tmp,
                                    stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE, bufsize=0,
                                    env=dict(os.environ, PYTHONUNBUFFERED="1"))
            try:
                got = b""
                while len(got) < len(b"Name? "):
                    chunk = os.read(proc.stdout.fileno(), 64)
                    if not chunk:
                        break
                    got += chunk
                self.assertEqual(got, b"Name? ")
                self.assertIsNone(proc.poll())      # still waiting for input
                proc.stdin.write(b"Ada\n")
                proc.stdin.flush()
                proc.stdin.close()
                rest = proc.stdout.read()
                proc.wait(timeout=20)
                self.assertEqual(rest, b"Ada\n")
            finally:
                if proc.poll() is None:
                    proc.kill()

    def test_eof_raises_eoferror(self):
        code = "try:\n    input('x')\nexcept EOFError:\n    print('EOF!')\n"
        proc, res = self._cli({"mode": "run", "code": code, "interactive": True}, "")
        self.assertTrue(res["ok"], res)
        self.assertEqual(proc.stdout.decode(), "xEOF!\n")

    def test_uncaught_eof_is_an_error(self):
        proc, res = self._cli({"mode": "run", "code": "input()\n", "interactive": True}, "")
        self.assertFalse(res["ok"])
        self.assertEqual(res["error"]["type"], "EOFError")
        self.assertEqual(res["error"]["line"], 1)

    def test_not_interactive_ignores_pipe(self):
        # default: the real stdin is never read, even if something is piped in
        proc, res = self._cli({"mode": "run", "code": "input()\n"}, "piped\n")
        self.assertEqual(res["error"]["type"], "EOFError")

    def test_check_mode_ignores_interactive(self):
        proc, res = self._cli({"mode": "check", "check": "stdout", "expected": "", "code": "input()\n",
                               "interactive": True}, "piped\n")
        self.assertEqual(res["error"]["type"], "EOFError")
        self.assertFalse(res["ok"])

    def test_interactive_false_string_is_not_interactive(self):
        proc, res = self._cli({"mode": "run", "code": "input()\n", "interactive": "yes"}, "piped\n")
        self.assertEqual(res["error"]["type"], "EOFError")

    def test_in_process_execute_unaffected(self):
        # execute() called in-process (Pyodide path) never reads the host stdin unless interactive is set
        r = run("print(input())", stdin="hello\n")
        self.assertEqual(r["stdout"], "hello\nhello\n")


if __name__ == "__main__":
    unittest.main()
