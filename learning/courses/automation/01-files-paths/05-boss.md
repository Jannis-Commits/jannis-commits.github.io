---
title: "Boss: The Log Sorter"
type: code
runtime: any
check: tests
xp: 45
boss: true
---
The castle watchtowers write log files all night: lines like `[INFO] Gate opened` and `[ERROR] Dragon at the gate`, mixed with the occasional scribble. The captain wants them sorted **by level**. Time to combine pathlib, glob, regex and argparse into a real tool.

## Task

Write two functions:

**`sort_logs(folder)`**

1. Find all `.log` files directly in `folder` (use glob) and process them in **sorted name order**.
2. Read each line. Lines shaped like `[LEVEL] message` are parsed with a regex. Other lines are ignored.
3. Create a subfolder `sorted` inside `folder` and write one file per level: `sorted/<LEVEL>.txt` (e.g. `sorted/ERROR.txt`), containing the messages of that level, one per line, in the order they were read.
4. Return a dict mapping each level to how many messages it had, for example `{"INFO": 3, "ERROR": 2}`.

**`main(argv=None)`**

Takes the option `--folder` (required), calls `sort_logs`, then prints one line per level in alphabetical order of level: `ERROR: 2`, `INFO: 3`.

The starter contains a helper `make_logs(folder)` that creates example logs, so you can try your tool: call `make_logs("watch")` and then `main(["--folder", "watch"])`.

```python starter
import argparse
import re
from pathlib import Path


def make_logs(folder):
    folder = Path(folder)
    folder.mkdir(parents=True, exist_ok=True)
    (folder / "north.log").write_text("[INFO] Gate opened\n[ERROR] Dragon at the gate\nscribble\n")
    (folder / "south.log").write_text("[INFO] Torch lit\n[WARN] Low on arrows\n[INFO] Dawn\n")


def sort_logs(folder):
    pass


def main(argv=None):
    pass
```

```python solution
import argparse
import re
from pathlib import Path


def make_logs(folder):
    folder = Path(folder)
    folder.mkdir(parents=True, exist_ok=True)
    (folder / "north.log").write_text("[INFO] Gate opened\n[ERROR] Dragon at the gate\nscribble\n")
    (folder / "south.log").write_text("[INFO] Torch lit\n[WARN] Low on arrows\n[INFO] Dawn\n")


def sort_logs(folder):
    folder = Path(folder)
    by_level = {}
    for log in sorted(folder.glob("*.log")):
        for line in log.read_text().splitlines():
            m = re.match(r"\[(\w+)\] (.*)", line)
            if m:
                by_level.setdefault(m.group(1), []).append(m.group(2))
    out = folder / "sorted"
    out.mkdir(exist_ok=True)
    for level, messages in by_level.items():
        (out / f"{level}.txt").write_text("\n".join(messages) + "\n")
    return {level: len(messages) for level, messages in by_level.items()}


def main(argv=None):
    parser = argparse.ArgumentParser(description="Sort log lines by level")
    parser.add_argument("--folder", required=True)
    args = parser.parse_args(argv)
    counts = sort_logs(args.folder)
    for level in sorted(counts):
        print(f"{level}: {counts[level]}")
```

```python tests
import io
from contextlib import redirect_stdout
from pathlib import Path


def _logs(folder):
    folder = Path(folder)
    folder.mkdir(parents=True, exist_ok=True)
    (folder / "b.log").write_text("[WARN] Low on arrows\n[INFO] Dawn\nnoise\n")
    (folder / "a.log").write_text("[INFO] Gate opened\n[ERROR] Dragon at the gate\n[INFO] Torch lit\n")
    (folder / "ignored.txt").write_text("[ERROR] this is not a .log file\n")
    return folder


def test_counts():
    f = _logs("pq_tower1")
    counts = sort_logs(f)
    assert counts == {"INFO": 3, "ERROR": 1, "WARN": 1}, f"sort_logs should count messages per level, got {counts}"


def test_files_written():
    f = _logs("pq_tower2")
    sort_logs(f)
    info = f / "sorted" / "INFO.txt"
    assert info.exists(), "sorted/INFO.txt should have been created"
    assert info.read_text().splitlines() == ["Gate opened", "Torch lit", "Dawn"], \
        f"INFO.txt should list messages in read order (a.log before b.log), got {info.read_text().splitlines()}"
    assert (f / "sorted" / "ERROR.txt").read_text().splitlines() == ["Dragon at the gate"], "ERROR.txt is wrong"


def test_only_log_files():
    f = _logs("pq_tower3")
    counts = sort_logs(f)
    assert counts["ERROR"] == 1, "ignored.txt is not a .log file and must not be read"


def test_no_logs():
    Path("pq_tower4").mkdir(exist_ok=True)
    assert sort_logs("pq_tower4") == {}, "an empty folder should give an empty dict"


def test_main_output():
    f = _logs("pq_tower5")
    buf = io.StringIO()
    with redirect_stdout(buf):
        main(["--folder", str(f)])
    assert buf.getvalue().splitlines() == ["ERROR: 1", "INFO: 3", "WARN: 1"], \
        f"main should print one line per level in alphabetical order, got {buf.getvalue().splitlines()}"
    assert (f / "sorted" / "WARN.txt").exists(), "main should also write the sorted files"
```

## Hints
- Start with `for log in sorted(folder.glob("*.log")):` and `log.read_text().splitlines()`.
- Collect messages in a dict of lists: `by_level.setdefault(level, []).append(message)`.
- The sorted folder: `(folder / "sorted").mkdir(exist_ok=True)`, then write each file with `"\n".join(messages) + "\n"`.
- `main` is the argparse pattern from the last lesson. Print `f"{level}: {counts[level]}"` for `sorted(counts)`.
