---
title: Paths with pathlib
type: code
runtime: any
check: tests
xp: 15
---
Automation is the art of making the computer do your chores. The first chore is knowing where files live. Python's `pathlib` module treats paths as **objects** instead of fragile strings:

```python
from pathlib import Path

folder = Path("guild") / "logs"        # the / operator joins path parts
note = folder / "day1.txt"

print(note)           # guild/logs/day1.txt
print(note.name)      # day1.txt
print(note.stem)      # day1
print(note.suffix)    # .txt
print(note.parent)    # guild/logs
```

And paths can *do* things:

```python
folder.mkdir(parents=True, exist_ok=True)   # create the folder (and parents), no error if it exists
note.write_text("The dragon sleeps.\n")     # create/overwrite the file
print(note.read_text())                     # read it back
print(note.exists())                        # True
```

`parents=True` creates missing parent folders, `exist_ok=True` means "it's fine if it is already there". This works the same on Windows, Mac and Linux, because `Path` takes care of `/` versus `\`.

## Task

Write two functions:

- `save_note(folder, name, text)` creates the folder if needed (including parents), writes `text` into a file called `name + ".txt"` inside it, and **returns the Path** of the file.
- `describe(path)` takes a `Path` and returns a string like `"day1 (.txt)"`: the stem, then the suffix in brackets.

```python starter
from pathlib import Path


def save_note(folder, name, text):
    pass


def describe(path):
    pass
```

```python solution
from pathlib import Path


def save_note(folder, name, text):
    folder = Path(folder)
    folder.mkdir(parents=True, exist_ok=True)
    note = folder / (name + ".txt")
    note.write_text(text)
    return note


def describe(path):
    return f"{path.stem} ({path.suffix})"
```

```python tests
from pathlib import Path


def test_creates_file():
    p = save_note("pq_notes/deep/er", "day1", "The dragon sleeps.\n")
    assert isinstance(p, Path), "save_note should return a Path"
    assert p.exists(), "the file should exist after save_note"
    assert p.read_text() == "The dragon sleeps.\n", "the file should contain the text"


def test_path_parts():
    p = save_note("pq_notes2", "map", "x")
    assert p.name == "map.txt", f"the file name should be map.txt, got {p.name}"
    assert p.parent.name == "pq_notes2", "the file should be inside the given folder"


def test_existing_folder_ok():
    save_note("pq_notes3", "a", "1")
    p = save_note("pq_notes3", "b", "2")
    assert p.exists(), "saving into an existing folder must not crash (exist_ok=True)"


def test_describe():
    assert describe(Path("guild/day1.txt")) == "day1 (.txt)", 'describe(Path("guild/day1.txt")) should be "day1 (.txt)"'
    assert describe(Path("scroll.md")) == "scroll (.md)", 'describe(Path("scroll.md")) should be "scroll (.md)"'
```

## Hints
- `folder = Path(folder)` makes sure you have a Path even if a string was passed in.
- `folder.mkdir(parents=True, exist_ok=True)` before writing.
- Build the file path with `folder / (name + ".txt")`, write with `.write_text(text)`, then return it.
- `path.stem` and `path.suffix` give the two parts for `describe`.
