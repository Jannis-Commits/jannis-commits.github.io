---
title: with Blocks
type: output
runtime: any
xp: 10
---
Forgetting `close()` is easy, and a crash in the middle can skip it too. Python has a safer pattern: the **`with` block**.

```python
with open("notes.txt", "w") as f:
    f.write("Hello\n")
# the file is closed automatically here
```

Everything indented under `with` can use the file. When the block ends, even if an error happens, Python closes the file for you. This is how most Python programmers handle files, so use it from now on.

Some useful details:

- `open(...) as f` gives the opened file the name `f`.
- Mode `"a"` appends to the end instead of erasing the file.
- After the block, the variable `f` still exists, but the file is closed. Reading from it would fail, and `f.closed` tells you `True`.

Predict what this spell prints. Watch the `"w"` and `"a"` modes carefully.

```python show
with open("log.txt", "w") as f:
    f.write("one\n")
    f.write("two\n")

with open("log.txt", "a") as f:
    f.write("three\n")

with open("log.txt") as f:
    lines = f.read().splitlines()

print(len(lines))
print(lines[-1])
print(f.closed)
```

Type the output exactly, one line per `print()`.

```text expected
3
three
True
```
