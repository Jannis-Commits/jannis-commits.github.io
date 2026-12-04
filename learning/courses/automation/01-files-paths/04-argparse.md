---
title: Command-Line Arguments
type: code
runtime: any
check: tests
xp: 20
---
Real automation scripts are launched from a terminal with options: `python greet.py --name Mira --times 3`. The `argparse` module reads those options for you, and even writes a `--help` page.

```python
import argparse


def main(argv=None):
    parser = argparse.ArgumentParser(description="Greet an adventurer")
    parser.add_argument("--name", required=True, help="who to greet")
    parser.add_argument("--times", type=int, default=1, help="how often")
    parser.add_argument("--shout", action="store_true", help="use capital letters")
    args = parser.parse_args(argv)

    print(args.name, args.times, args.shout)
```

- `--name` takes a value, and `required=True` makes it mandatory.
- `type=int` converts the text to a number, and `default=1` is used when the option is missing.
- `action="store_true"` makes a **flag**: no value, it is `True` if present and `False` otherwise.
- `parser.parse_args(argv)` parses the list `argv`. When `argv` is `None`, argparse reads the real command line.

Taking `argv` as a parameter makes `main` **testable**: PyQuest calls `main(["--name", "Mira"])` just as the terminal would. In a normal script file you would end with `if __name__ == "__main__": main()`; here PyQuest calls `main` for you, so leave that out.

If an option is missing or invalid, argparse prints an error and exits.

## Task

Write `main(argv=None)` with these options:

- `--name` (required),
- `--times` (integer, default `1`),
- `--shout` (flag).

It prints the line `Hello, <name>!` exactly `times` times. With `--shout`, the line is in capital letters: `HELLO, <NAME>!`.

```python starter
import argparse


def main(argv=None):
    pass
```

```python solution
import argparse


def main(argv=None):
    parser = argparse.ArgumentParser(description="Greet an adventurer")
    parser.add_argument("--name", required=True)
    parser.add_argument("--times", type=int, default=1)
    parser.add_argument("--shout", action="store_true")
    args = parser.parse_args(argv)

    line = f"Hello, {args.name}!"
    if args.shout:
        line = line.upper()
    for _ in range(args.times):
        print(line)
```

```python tests
import io
from contextlib import redirect_stdout, redirect_stderr


def _run(argv):
    buf = io.StringIO()
    with redirect_stdout(buf):
        main(argv)
    return buf.getvalue()


def test_basic():
    out = _run(["--name", "Mira"])
    assert out == "Hello, Mira!\n", f'main(["--name", "Mira"]) should print "Hello, Mira!", got {out!r}'


def test_times():
    out = _run(["--name", "Bram", "--times", "3"])
    assert out == "Hello, Bram!\n" * 3, f"--times 3 should print the greeting 3 times, got {out!r}"


def test_shout():
    out = _run(["--shout", "--name", "Tess"])
    assert out == "HELLO, TESS!\n", f"--shout should use capital letters, got {out!r}"


def test_name_required():
    try:
        with redirect_stderr(io.StringIO()), redirect_stdout(io.StringIO()):
            main([])
    except SystemExit as exc:
        assert exc.code != 0, "a missing --name should exit with an error code"
    else:
        raise AssertionError("main([]) should fail because --name is required (required=True)")
```

## Hints
- Create the parser with `argparse.ArgumentParser()` and add the three options with `parser.add_argument(...)`.
- Read the values from `args.name`, `args.times` and `args.shout` after `args = parser.parse_args(argv)`.
- Do not forget to pass `argv` to `parse_args`: that is how the tests give your function its arguments.
