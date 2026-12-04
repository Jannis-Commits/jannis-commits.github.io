---
title: int and float
type: code
runtime: any
check: tests
xp: 10
---
Python has two main kinds of numbers:

- **`int`** is a whole number: `3`, `0`, `-12`, `1000`.
- **`float`** is a number with a decimal point: `2.5`, `-0.75`, `3.14`.

The decimal point is what decides. Even `5.0` is a float, because you wrote it with a point, while `5` is an int. Python keeps them apart because they behave a little differently, as you will see when we start doing arithmetic.

```python
lives = 3          # int
speed = 2.5        # float
armor = 5.0        # float, despite looking like 5
big = 1_000_000    # int; underscores just make long numbers readable
```

Notice there are **no quotes** around numbers. `3` is a number but `"3"` is text, and Python treats them very differently. Decimals use a **dot**, never a comma: `2.5`, not `2,5`.

## Task

Stock the hero's backpack. Create these variables:

- `lives` is the whole number `3`
- `speed` is the decimal number `2.5`
- `gold` is the whole number `1000`
- `armor` is the number `5`, but it must be a **float**

The first one is done for you.

```python starter
lives = 3
# speed: the decimal number 2.5
# gold: the whole number 1000
# armor: a float with the value 5
```

```python solution
lives = 3
speed = 2.5
gold = 1000
armor = 5.0
```

```python tests
def _get(name):
    assert name in globals(), f"Create a variable called {name}"
    return globals()[name]


def test_lives():
    assert type(_get("lives")) is int and lives == 3, "lives should be the int 3"


def test_speed():
    v = _get("speed")
    assert type(v) is float and v == 2.5, "speed should be the float 2.5"


def test_gold():
    v = _get("gold")
    assert type(v) is int and v == 1000, "gold should be the int 1000 (no decimal point)"


def test_armor():
    v = _get("armor")
    assert v == 5, "armor should have the value 5"
    assert type(v) is float, "armor must be a float: write it with a decimal point, like 5.0"
```

## Hints
- Whole numbers have no decimal point at all: `gold = 1000`.
- Decimal numbers use a dot: `speed = 2.5`.
- For `armor`, the value is 5 but the type must be float. How do you write 5 with a decimal point?
