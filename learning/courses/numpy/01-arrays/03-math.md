---
title: Math on Whole Arrays
type: code
runtime: any
check: tests
xp: 15
---
Arithmetic on arrays works **element by element**:

```python
import numpy as np

a = np.array([1, 2, 3])
b = np.array([10, 20, 30])

print(a + b)      # [11 22 33]
print(a * b)      # [10 40 90]
print(a * 2)      # [2 4 6]    (the number is "broadcast" to every element)
print(a ** 2)     # [1 4 9]
```

Comparisons also work on whole arrays and give a **boolean array**, which you can use as a filter:

```python
hp = np.array([30, 80, 55, 10])
print(hp > 50)          # [False  True  True False]
print(hp[hp > 50])      # [80 55]
```

And there are summary methods: `hp.sum()`, `hp.mean()`, `hp.max()`, `hp.min()`.

## Task

Write a function `battle_report(base, bonus)` that gets two arrays of the same length (base damage per hero, bonus damage per hero) and returns a tuple `(total, strong)`:

- `total`: the array `base + bonus * 2` (bonus counts double).
- `strong`: only the elements of `total` that are **greater than 50**, as an array.

No loops allowed. Use array math!

```python starter
import numpy as np


def battle_report(base, bonus):
    pass
```

```python solution
import numpy as np


def battle_report(base, bonus):
    total = base + bonus * 2
    strong = total[total > 50]
    return total, strong
```

```python tests
import numpy as np


def test_total():
    total, _ = battle_report(np.array([10, 20, 30]), np.array([1, 2, 3]))
    assert list(total) == [12, 24, 36], "total should be base + bonus * 2, here [12, 24, 36]"


def test_strong():
    total, strong = battle_report(np.array([40, 10, 50]), np.array([5, 5, 0]))
    assert list(total) == [50, 20, 50], "total should be [50, 20, 50]"
    assert len(strong) == 0, "no total is greater than 50, so strong must be empty (50 is not greater than 50)"


def test_strong_values():
    _, strong = battle_report(np.array([60, 10, 40]), np.array([0, 5, 10]))
    assert list(strong) == [60, 60], "strong should be [60, 60]"
    assert isinstance(strong, np.ndarray), "strong should be a NumPy array"
```

## Hints
- `base + bonus * 2` already does the whole computation: no `for` needed.
- To filter: `total[total > 50]`. The inner `total > 50` makes a boolean array, and the outer brackets keep only the `True` positions.
- Return both with `return total, strong`.
