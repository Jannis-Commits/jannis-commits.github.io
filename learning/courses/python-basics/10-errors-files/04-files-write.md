---
title: Writing Files
type: code
runtime: any
check: tests
xp: 15
---
Variables vanish when the program ends. To keep information, such as a high score or a save game, you write it to a **file**.

```python
f = open("notes.txt", "w")
f.write("First line\n")
f.write("Second line\n")
f.close()
```

Step by step:

- `open(name, mode)` opens (or creates) the file. The mode `"w"` means **write**. Careful: it **erases** the old content of the file first!
- `f.write(text)` writes a string. It does **not** add a line break for you, so end each line with `\n`.
- `f.close()` finishes the job. Data may sit in a buffer until the file is closed, so a forgotten `close()` can leave you with an empty file.

You can only write **strings**. To store a number, convert it first with `str()` or an f-string: `f.write(f"{gold}\n")`.

If you would rather add to the end of an existing file than replace it, use mode `"a"` (**append**).

Your programs run in their own little working folder, and files are created right there, so a plain name like `"quest.txt"` is all you need.

## Task

Write a file called `quest.txt` that contains exactly these three lines:

```text
Find the sword
Slay the slime
Return home
```

Each line must end with a line break (`\n`). Do not forget to close the file.

```python starter
f = open("quest.txt", "w")
# Write the three lines here
```

```python solution
f = open("quest.txt", "w")
f.write("Find the sword\n")
f.write("Slay the slime\n")
f.write("Return home\n")
f.close()
```

```python tests
import os


def test_file_exists():
    assert os.path.exists("quest.txt"), 'There is no file called quest.txt. Open it with open("quest.txt", "w")'


def test_content():
    with open("quest.txt") as check:
        content = check.read()
    assert content != "", "quest.txt is empty. Did you write the lines and call f.close()?"
    assert content == "Find the sword\nSlay the slime\nReturn home\n", f"quest.txt should hold the three lines, each ending with a line break. It holds: {content!r}"
```

## Hints
- Call `f.write(...)` once per line. Remember the `\n` at the end of each text.
- The three lines are `Find the sword`, `Slay the slime` and `Return home`.
- Finish with `f.close()`, otherwise the text may never reach the file.
