---
title: "Boss: Character Sheet"
type: code
runtime: any
check: tests
xp: 40
boss: true
---
Every hero needs a character sheet, and the guild clerk has left yours half empty. This boss combines variables, all four basic types, conversion and `print()`.

Remember the pieces you have collected: assign with `=`, text goes in quotes, decimals have a dot, booleans are `True` and `False`, and `int()` turns text into a whole number.

## Task

Create these variables below the starter lines:

- `name`: a string, your hero's name (not empty)
- `level`: an **int**, at least `1`
- `health`: a **float**, such as `87.5`
- `is_brave`: a **bool**
- `gold`: an **int** made by converting the text in `gold_text` with `int()`

Then print the sheet in exactly this layout, 6 lines in total, using your variables (use `print("Name:", name)` style, since a comma puts a space between the items):

```text
=== CHARACTER SHEET ===
Name: <name>
Level: <level>
Health: <health>
Brave: <is_brave>
Gold: 250
```

```python starter
gold_text = "250"

print("=== CHARACTER SHEET ===")
# Create name, level, health, is_brave and gold, then print them below
```

```python solution
gold_text = "250"

name = "Mira"
level = 3
health = 87.5
is_brave = True
gold = int(gold_text)

print("=== CHARACTER SHEET ===")
print("Name:", name)
print("Level:", level)
print("Health:", health)
print("Brave:", is_brave)
print("Gold:", gold)
```

```python tests
def _get(name):
    assert name in globals(), f"Create a variable called {name}"
    return globals()[name]


def _lines():
    return OUTPUT.strip().splitlines()


def test_name():
    v = _get("name")
    assert isinstance(v, str) and v.strip() != "", "name must be a non-empty string, like \"Mira\""


def test_level():
    v = _get("level")
    assert type(v) is int, f"level must be an int (a whole number), not a {type(v).__name__}"
    assert v >= 1, "level must be at least 1"


def test_health():
    assert type(_get("health")) is float, "health must be a float, so give it a decimal point, like 87.5"


def test_is_brave():
    assert type(_get("is_brave")) is bool, "is_brave must be True or False (a bool, no quotes)"


def test_gold():
    v = _get("gold")
    assert type(v) is int and v == 250, "gold must be the int 250. Convert gold_text with int()"


def test_line_count():
    assert len(_lines()) == 6, f"The sheet needs exactly 6 lines, your program printed {len(_lines())}"


def test_header():
    lines = _lines()
    assert lines and lines[0] == "=== CHARACTER SHEET ===", "The first line must be === CHARACTER SHEET ==="


def test_sheet_matches_variables():
    lines = _lines()
    assert len(lines) == 6, "Print all 6 lines first"
    expected = [
        f"Name: {_get('name')}",
        f"Level: {_get('level')}",
        f"Health: {_get('health')}",
        f"Brave: {_get('is_brave')}",
        f"Gold: {_get('gold')}",
    ]
    for got, want in zip(lines[1:], expected):
        assert got == want, f'Expected the line "{want}", but your program printed "{got}"'
```

## Hints
- Start with the five assignments, one per line, then add one `print()` per sheet line.
- `print("Level:", level)` prints `Level: 3`. The comma adds the space for you.
- For `gold`, write `gold = int(gold_text)`. The sheet must show `Gold: 250`.
