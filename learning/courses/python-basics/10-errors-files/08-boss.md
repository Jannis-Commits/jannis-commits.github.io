---
title: "Boss: The Save File"
type: code
runtime: any
check: tests
xp: 50
boss: true
---
A hero should never lose their progress. The guild archivist asks you to build **The Save File**: a tiny system that stores a player in a text file and reads it back. It uses everything from this chapter: functions, dicts, `with` blocks, `raise` and `try` / `except`.

A save file looks like this, one `key=value` pair per line:

```text
name=Mira
level=3
gold=120
```

Splitting a line at the equals sign gives you the key and the value (which is why you learned about unpacking):

```python
key, value = "level=3".split("=")    # "level", "3"
```

## Task

Write two functions.

**`save_game(filename, player)`** writes the player dict (with the keys `"name"`, `"level"` and `"gold"`) to the file, in exactly the order `name`, `level`, `gold`, one `key=value` line each. Use a `with` block. Before writing anything, check the player:

- raise a `ValueError` if `level` is below `1`
- raise a `ValueError` if `gold` is below `0`

**`load_game(filename)`** reads the file and returns a dict with `"name"` (a string) and `"level"` and `"gold"` (both **integers**). Ignore blank lines. If the file does **not exist**, catch the `FileNotFoundError` and return a fresh new player instead: `{"name": "Newbie", "level": 1, "gold": 0}`.

```python starter
def save_game(filename, player):
    pass


def load_game(filename):
    pass
```

```python solution
def save_game(filename, player):
    if player["level"] < 1:
        raise ValueError("level must be at least 1")
    if player["gold"] < 0:
        raise ValueError("gold cannot be negative")
    with open(filename, "w") as f:
        f.write(f"name={player['name']}\n")
        f.write(f"level={player['level']}\n")
        f.write(f"gold={player['gold']}\n")


def load_game(filename):
    player = {}
    try:
        with open(filename) as f:
            for line in f:
                line = line.strip()
                if line == "":
                    continue
                key, value = line.split("=")
                player[key] = value
    except FileNotFoundError:
        return {"name": "Newbie", "level": 1, "gold": 0}
    player["level"] = int(player["level"])
    player["gold"] = int(player["gold"])
    return player
```

```python tests
import os


def _read(filename):
    with open(filename) as check:
        return check.read()


def test_save_writes_exact_lines():
    save_game("hero1.sav", {"name": "Mira", "level": 3, "gold": 120})
    assert os.path.exists("hero1.sav"), "save_game should create the file"
    got = _read("hero1.sav")
    assert got == "name=Mira\nlevel=3\ngold=120\n", f"The file should hold name, level and gold lines in that order, each with a line break. It holds: {got!r}"


def test_save_overwrites():
    save_game("hero2.sav", {"name": "Old", "level": 9, "gold": 999})
    save_game("hero2.sav", {"name": "Tom", "level": 1, "gold": 0})
    got = _read("hero2.sav")
    assert got == "name=Tom\nlevel=1\ngold=0\n", f"Saving twice should replace the old save, not add to it. The file holds: {got!r}"


def test_load_reads_values():
    with open("hero3.sav", "w") as f:
        f.write("name=Pip\nlevel=7\ngold=42\n")
    player = load_game("hero3.sav")
    assert player == {"name": "Pip", "level": 7, "gold": 42}, f"load_game should return the player dict, got {player!r}"


def test_load_converts_numbers():
    with open("hero4.sav", "w") as f:
        f.write("name=Pip\nlevel=7\ngold=42\n")
    player = load_game("hero4.sav")
    assert isinstance(player["level"], int), 'player["level"] must be an int, not text. Use int(...)'
    assert isinstance(player["gold"], int), 'player["gold"] must be an int, not text. Use int(...)'


def test_load_ignores_blank_lines():
    with open("hero5.sav", "w") as f:
        f.write("name=Lia\n\nlevel=2\n\ngold=5\n\n")
    player = load_game("hero5.sav")
    assert player == {"name": "Lia", "level": 2, "gold": 5}, f"Blank lines in the file should be ignored, got {player!r}"


def test_round_trip():
    original = {"name": "Mira", "level": 12, "gold": 3500}
    save_game("hero6.sav", original)
    assert load_game("hero6.sav") == original, "Saving a player and loading it again should give the same dict"


def test_missing_file_gives_new_player():
    player = load_game("nobody-saved-here.sav")
    assert player == {"name": "Newbie", "level": 1, "gold": 0}, f"A missing file should give the new player dict, got {player!r}"


def test_bad_level_is_rejected():
    try:
        save_game("hero7.sav", {"name": "Bad", "level": 0, "gold": 5})
    except ValueError:
        pass
    else:
        raise AssertionError("save_game should raise a ValueError when level is below 1")
    assert not os.path.exists("hero7.sav"), "Check the player BEFORE opening the file, so a bad player does not create a save file"


def test_negative_gold_is_rejected():
    try:
        save_game("hero8.sav", {"name": "Poor", "level": 2, "gold": -1})
    except ValueError:
        pass
    else:
        raise AssertionError("save_game should raise a ValueError when gold is below 0")
```

## Hints
- In `save_game`, do the two `if ... raise ValueError(...)` checks first, then open the file with `with open(filename, "w") as f:` and write three f-string lines ending in `\n`.
- In `load_game`, put the `with open(filename) as f:` loop inside `try:` and add `except FileNotFoundError:` that returns the default player.
- Loop over the lines, `strip()` each one, `continue` on empty lines, and use `key, value = line.split("=")` to fill the dict.
- The level and gold are read as text. Convert them with `int()` before returning.
