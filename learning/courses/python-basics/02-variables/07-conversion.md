---
title: Converting Types
type: code
runtime: any
check: tests
xp: 15
---
Data does not always arrive in the type you need. Text typed by a player is always a string, even if it says `"120"`. To change a value from one type to another, use the type's own name as a function:

```python
gold = int("120")        # text -> whole number: 120
weight = float("3.5")    # text -> decimal number: 3.5
label = str(7)           # number -> text: "7"
```

- `int(...)` makes a whole number. Given a float it **cuts off** the decimals without rounding, so `int(9.99)` is `9`.
- `float(...)` makes a decimal number, so `float(3)` is `3.0`.
- `str(...)` makes text out of nearly anything.

A conversion creates a **new** value and leaves the original alone. You must store the result, otherwise it is lost:

```python
level_text = "7"
int(level_text)             # computed, then thrown away
level = int(level_text)     # computed and kept
```

Some text cannot be converted. `int("dragon")` stops with `ValueError: invalid literal for int()`. Python refuses to guess what a dragon is as a number.

## Task

The guild scribe wrote everything down as text. Convert the three values in the starter:

- `gold` is the integer made from `gold_text`
- `weight` is the float made from `weight_text`
- `level_text` is the string made from `level`

```python starter
gold_text = "120"
weight_text = "3.5"
level = 7

# Convert with int(), float() and str()
gold = gold_text
weight = weight_text
level_text = level
```

```python solution
gold_text = "120"
weight_text = "3.5"
level = 7

gold = int(gold_text)
weight = float(weight_text)
level_text = str(level)
```

```python tests
def _get(name):
    assert name in globals(), f"Create a variable called {name}"
    return globals()[name]


def test_gold():
    v = _get("gold")
    assert type(v) is int, f"gold should be an int, but it is a {type(v).__name__}. Use int(gold_text)"
    assert v == 120, "gold should be 120"


def test_weight():
    v = _get("weight")
    assert type(v) is float, f"weight should be a float, but it is a {type(v).__name__}. Use float(weight_text)"
    assert v == 3.5, "weight should be 3.5"


def test_level_text():
    v = _get("level_text")
    assert type(v) is str, f"level_text should be a str, but it is a {type(v).__name__}. Use str(level)"
    assert v == "7", 'level_text should be the text "7"'


def test_level_untouched():
    assert type(_get("level")) is int and level == 7, "Keep level as the number 7. str(level) creates a new value, so level itself stays an int"
```

## Hints
- Wrap each value in the matching function: `int(gold_text)`.
- Use `float(...)` for the decimal one and `str(...)` for turning the number into text.
- Don't forget the `=`. A conversion only counts if you store the result in a variable.
