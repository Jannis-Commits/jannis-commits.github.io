---
title: True and False
type: code
runtime: any
check: tests
xp: 10
---
Some questions only have two answers: Is the door open? Is the hero alive? Python has a type just for these yes/no values, called **`bool`** (short for *boolean*, after the mathematician George Boole). There are exactly two of them:

```python
is_alive = True
has_key = False
print(is_alive, has_key)
```

Two rules to remember:

- They are spelled with a **capital first letter**: `True` and `False`. Python is case sensitive, so `true` is just an unknown name and gives a `NameError`.
- They are **not text**. `True` has no quotes. The string `"True"` is something else entirely, even though it prints the same.

Booleans become very powerful once you start comparing values and making decisions, which are the topics of the next two chapters. For now, just get used to storing them.

## Task

The starter holds three bugs from a careless apprentice. Fix them so that all three variables hold real booleans:

- `is_alive` must be `True`
- `has_key` must be `False`
- `door_open` must be `True`

```python starter
is_alive = "True"
has_key = false
door_open = True
```

```python solution
is_alive = True
has_key = False
door_open = True
```

```python tests
def _get(name):
    assert name in globals(), f"Create a variable called {name}"
    return globals()[name]


def test_is_alive():
    v = _get("is_alive")
    assert v is True, 'is_alive must be the boolean True, without quotes. Remove the quotes around "True"'


def test_has_key():
    assert _get("has_key") is False, "has_key must be the boolean False (capital F)"


def test_door_open():
    assert _get("door_open") is True, "door_open must be the boolean True (capital T)"
```

## Hints
- Python complains about `false` because booleans start with a capital letter: `False`.
- Quotes turn a value into text. `"True"` is a string, but `True` is a boolean.
- `door_open` is already correct, so leave it alone.
