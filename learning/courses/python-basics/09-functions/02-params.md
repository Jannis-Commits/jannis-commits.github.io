---
title: Parameters
type: code
runtime: any
check: tests
xp: 15
---
A function that always does exactly the same thing is a bit boring. **Parameters** let you hand it different information each time. You list them between the brackets of the `def`:

```python
def greet(name):
    print(f"Welcome, {name}!")

greet("Mira")
greet("Tom")
```

This prints `Welcome, Mira!` and then `Welcome, Tom!`.

- `name` is a **parameter**: a variable that exists inside the function.
- `"Mira"` and `"Tom"` are **arguments**: the actual values you pass in when you call it.
- With several parameters, separate them with commas. The arguments are matched **by position**, so the first argument goes into the first parameter, and so on.

```python
def duel(hero, monster):
    print(f"{hero} fights {monster}!")

duel("Mira", "Slime")
```

If you pass too few or too many arguments, Python raises a `TypeError` and tells you how many it expected.

## Task

Write a function `announce(name, rank)` that prints a line in the form:

```text
Welcome, Mira the Mage!
```

for `announce("Mira", "Mage")`. The function should only **print**, nothing else. The tests will call it with different heroes.

```python starter
def announce(name, rank):
    pass
```

```python solution
def announce(name, rank):
    print(f"Welcome, {name} the {rank}!")
```

```python tests
import io
import contextlib


def _printed(*args):
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        announce(*args)
    return buf.getvalue().strip()


def test_mira():
    got = _printed("Mira", "Mage")
    assert got == "Welcome, Mira the Mage!", f'announce("Mira", "Mage") should print "Welcome, Mira the Mage!", got {got!r}'


def test_tom():
    got = _printed("Tom", "Rogue")
    assert got == "Welcome, Tom the Rogue!", f'announce("Tom", "Rogue") should print "Welcome, Tom the Rogue!", got {got!r}'


def test_order_matters():
    got = _printed("Rogue", "Tom")
    assert got == "Welcome, Rogue the Tom!", "The first parameter is the name and the second is the rank, in that order"
```

## Hints
- Delete `pass` and write one indented line inside the function.
- An f-string can use the parameters directly: `f"Welcome, {name} the {rank}!"`.
- Use `print()`, not `return`. Returning comes in the next lesson.
