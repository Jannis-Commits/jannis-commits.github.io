---
title: Finding Files with glob
type: code
runtime: any
check: tests
xp: 15
---
Which scrolls are in this folder? Which ones end in `.log`? A Path can search for you with **glob patterns**:

```python
from pathlib import Path

folder = Path("archive")

for p in folder.glob("*.txt"):       # files directly inside, ending in .txt
    print(p.name)

for p in folder.rglob("*.log"):      # rglob = recursive: also searches all subfolders
    print(p)
```

Pattern symbols:

- `*` matches any run of characters (`*.txt`, `report_*`),
- `?` matches exactly one character (`day?.txt` matches `day1.txt` but not `day10.txt`).

`glob` returns files in **arbitrary order**, so wrap it in `sorted(...)` whenever the order matters.

```python
names = sorted(p.name for p in folder.glob("*.txt"))
```

Also handy: `p.is_file()` and `p.is_dir()`.

## Task

Write two functions:

- `list_scrolls(folder)` returns a **sorted list of file names** (just names like `"a.txt"`, not full paths) for all `.txt` files directly in the folder.
- `count_logs(folder)` returns how many `.log` files exist in the folder **and all its subfolders**.

The starter includes a helper `make_demo(root)` that creates a small tree to experiment with: call it on `"demo"` and try your functions.

```python starter
from pathlib import Path


def make_demo(root):
    root = Path(root)
    (root / "old").mkdir(parents=True, exist_ok=True)
    (root / "b.txt").write_text("b")
    (root / "a.txt").write_text("a")
    (root / "x.log").write_text("x")
    (root / "old" / "y.log").write_text("y")
    (root / "old" / "c.txt").write_text("c")


def list_scrolls(folder):
    pass


def count_logs(folder):
    pass
```

```python solution
from pathlib import Path


def make_demo(root):
    root = Path(root)
    (root / "old").mkdir(parents=True, exist_ok=True)
    (root / "b.txt").write_text("b")
    (root / "a.txt").write_text("a")
    (root / "x.log").write_text("x")
    (root / "old" / "y.log").write_text("y")
    (root / "old" / "c.txt").write_text("c")


def list_scrolls(folder):
    return sorted(p.name for p in Path(folder).glob("*.txt"))


def count_logs(folder):
    return len(list(Path(folder).rglob("*.log")))
```

```python tests
from pathlib import Path


def _tree(root):
    root = Path(root)
    (root / "deep" / "deeper").mkdir(parents=True, exist_ok=True)
    for rel in ["z.txt", "m.txt", "notes.md", "one.log", "deep/two.log", "deep/deeper/three.log", "deep/skip.txt"]:
        (root / rel).write_text("data")
    return root


def test_list_scrolls():
    root = _tree("pq_glob_a")
    assert list_scrolls(root) == ["m.txt", "z.txt"], f"expected ['m.txt', 'z.txt'], got {list_scrolls(root)}"


def test_list_scrolls_accepts_str():
    _tree("pq_glob_b")
    assert list_scrolls("pq_glob_b") == ["m.txt", "z.txt"], "list_scrolls should also work with a plain string path"


def test_list_scrolls_no_subfolders():
    root = _tree("pq_glob_c")
    assert "skip.txt" not in list_scrolls(root), "list_scrolls must only look directly inside the folder (use glob, not rglob)"


def test_count_logs():
    root = _tree("pq_glob_d")
    assert count_logs(root) == 3, f"there are 3 .log files in the tree, got {count_logs(root)}"


def test_count_logs_empty():
    Path("pq_glob_e").mkdir(exist_ok=True)
    assert count_logs("pq_glob_e") == 0, "an empty folder has 0 logs"
```

## Hints
- `Path(folder).glob("*.txt")` yields Path objects. Use `p.name` for the file name.
- Wrap in `sorted(...)` to make the order predictable.
- `rglob("*.log")` searches subfolders too. It returns a generator, so use `len(list(...))` to count.
