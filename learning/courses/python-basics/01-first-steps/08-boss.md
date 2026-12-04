---
title: "Boss: The Guild Banner"
type: code
runtime: any
check: tests
xp: 40
boss: true
---
The guild hall needs a new banner above the entrance, and you were chosen to write it. This is your first boss: it combines everything from this chapter. Use several `print()` calls, keep your code tidy with a comment, and read any error message carefully if something goes wrong.

Remember that `print()` shows text exactly as you type it, so you can draw with characters. A line of equals signs makes a nice border:

```python
print("==============================")
```

## Task

Write a program that prints this banner, **5 lines** in total:

```text
==============================
   WELCOME TO THE GUILD
==============================
Name: <your hero name>
Rank: Apprentice
```

- The top and bottom lines are borders made of exactly **30** `=` characters.
- The title line contains the words `WELCOME TO THE GUILD`.
- The fourth line starts with `Name: ` followed by a hero name of your choice.
- The last line is exactly `Rank: Apprentice`.
- Add at least one comment that explains your code.

```python starter
# Boss: The Guild Banner
# Write your banner program below.
```

```python solution
# Boss: The Guild Banner
# A banner with a border, a title and a name tag.
print("==============================")
print("   WELCOME TO THE GUILD")
print("==============================")
print("Name: Sir Debugs-a-Lot")
print("Rank: Apprentice")
```

```python tests
def _lines():
    return OUTPUT.strip().splitlines()


def test_five_lines():
    assert len(_lines()) == 5, f"The banner needs exactly 5 lines, your program printed {len(_lines())}"


def test_borders():
    lines = _lines()
    assert len(lines) >= 3, "Print the top border, the title and the bottom border first"
    assert lines[0] == "=" * 30, "Line 1 must be exactly 30 equals signs"
    assert lines[2] == "=" * 30, "Line 3 must be exactly 30 equals signs"


def test_title():
    lines = _lines()
    assert len(lines) >= 2 and "WELCOME TO THE GUILD" in lines[1], "Line 2 must contain WELCOME TO THE GUILD"


def test_name_tag():
    lines = _lines()
    assert len(lines) >= 4, "Line 4 should be the name tag"
    assert lines[3].startswith("Name: ") and len(lines[3]) > len("Name: "), 'Line 4 must look like "Name: " followed by your hero name'


def test_rank():
    lines = _lines()
    assert len(lines) >= 5 and lines[4] == "Rank: Apprentice", 'Line 5 must be exactly "Rank: Apprentice"'
```

## Hints
- Each line of the banner is one `print()`. You need five of them, in order.
- Count the `=` characters carefully: you need 30. Copy the border line instead of typing it twice.
- The spaces before `WELCOME` are free to choose, but the words must be there. The checker only looks for `WELCOME TO THE GUILD` inside the line.
