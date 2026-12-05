---
title: Element-wise Math
type: code
runtime: any
check: tests
xp: 15
---
In chapter 1 you saw that `a + 1` adds to every element. Two arrays of the **same shape** combine **element by element**: the first with the first, the second with the second, and so on. This works for every operator:

```python
import numpy as np

a = np.array([12, 20, 15])
b = np.array([5, 8, 3])

print(a + b)    # [17 28 18]
print(a - b)    # [ 7 12 12]
print(a * b)    # [ 60 160  45]
print(a / b)    # [2.4 2.5 5. ]   (true division: always floats)
print(a // b)   # [2 2 5]         (floor division)
print(a % b)    # [2 4 0]         (remainder)
print(a ** 2)   # [144 400 225]
```

No loops, no `zip`. NumPy runs the loop for you, in fast compiled code.

One warning: `*` multiplies element by element. It is **not** matrix multiplication (that has its own operator, which you will meet soon).

## Task

Two arrays are given: `attack` and `defense`. Compute, with array math only:

- `damage`: `attack - defense`
- `ratio`: `attack / defense`
- `rounds`: `attack // defense` (whole rounds)
- `leftover`: `attack % defense` (the remainder)

```python starter
import numpy as np

attack = np.array([12, 20, 15])
defense = np.array([5, 8, 3])

damage = None
ratio = None
rounds = None
leftover = None
```

```python solution
import numpy as np

attack = np.array([12, 20, 15])
defense = np.array([5, 8, 3])

damage = attack - defense
ratio = attack / defense
rounds = attack // defense
leftover = attack % defense
```

```python tests
import numpy as np


def test_damage():
    assert np.asarray(damage).tolist() == [7, 12, 12], "damage should be attack - defense = [7, 12, 12]"


def test_ratio():
    assert np.allclose(np.asarray(ratio, dtype=float), [2.4, 2.5, 5.0]), "ratio should be attack / defense = [2.4, 2.5, 5.0]"


def test_rounds():
    assert np.asarray(rounds).tolist() == [2, 2, 5], "rounds should be attack // defense = [2, 2, 5]"


def test_leftover():
    assert np.asarray(leftover).tolist() == [2, 4, 0], "leftover should be attack % defense = [2, 4, 0]"
```

## Hints
- Treat the arrays like single numbers: `attack - defense`.
- `/` is true division, `//` is floor division and `%` is the remainder.
- Use the arrays as they are. No `for` loops needed.
