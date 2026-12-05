---
title: Random Generators
type: code
runtime: any
check: tests
xp: 15
---
Every dungeon needs a little chance: a dice roll, a loot drop, a surprise goblin. NumPy's **random generator** is your bag of dice:

```python
import numpy as np

rng = np.random.default_rng(42)       # create a generator with a seed

rng.integers(1, 7, size=5)            # 5 whole numbers from 1 to 6
rng.random(3)                         # 3 floats between 0 and 1
rng.choice(["sword", "bow", "staff"]) # one random pick from a list
```

Three details to remember:

- `rng.integers(low, high, size=n)` **excludes** `high`, just like `range()`. For a six-sided die you write `(1, 7)`.
- `rng.random(n)` gives floats from 0 (included) up to 1 (excluded).
- `rng.choice(options)` picks one item. Add `size=n` to pick several.

## Why the seed?

The number in `default_rng(42)` is the **seed**. A generator is not truly random: it follows a recipe that starts at the seed. The same seed always produces the same sequence, so your program behaves **the same on every run**. That makes bugs reproducible and results shareable. Without a seed, every run would be different and you could never say "it worked yesterday".

In this course we always use a fixed seed.

## Task

Create a generator and use it, in this order:

1. `rng`: a generator created with seed `7`.
2. `rolls`: **10** rolls of a six-sided die (`rng.integers`).
3. `chances`: **4** random floats (`rng.random`).
4. `loot`: one random item picked from the list `items`.

```python starter
import numpy as np

items = ["sword", "shield", "potion", "scroll"]

rng = None
rolls = None
chances = None
loot = None
```

```python solution
import numpy as np

items = ["sword", "shield", "potion", "scroll"]

rng = np.random.default_rng(7)
rolls = rng.integers(1, 7, size=10)
chances = rng.random(4)
loot = rng.choice(items)
```

```python tests
import numpy as np


def test_rng():
    assert isinstance(rng, np.random.Generator), "rng must come from np.random.default_rng(7)"


def test_rolls_shape_and_range():
    assert isinstance(rolls, np.ndarray) and rolls.shape == (10,), "rolls should be an array of 10 numbers"
    assert rolls.min() >= 1 and rolls.max() <= 6, "a die shows 1 to 6: remember that the high value of integers() is excluded, so use (1, 7)"


def test_seed_is_repeatable():
    again = np.random.default_rng(7).integers(1, 7, size=10)
    assert np.array_equal(rolls, again), "rolls must be the FIRST thing drawn from default_rng(7)"


def test_chances():
    assert isinstance(chances, np.ndarray) and chances.shape == (4,), "chances should be an array of 4 floats (rng.random(4))"
    assert (chances >= 0).all() and (chances < 1).all(), "rng.random gives floats from 0 up to (not including) 1"


def test_loot():
    assert str(loot) in items, "loot must be one of the items in the list (use rng.choice(items))"
```

## Hints
- `rng = np.random.default_rng(7)`: the seed goes inside the brackets.
- `rng.integers(1, 7, size=10)` gives ten numbers from 1 to 6.
- `rng.random(4)` and `rng.choice(items)` finish the job. Keep the order: rolls, chances, loot.
