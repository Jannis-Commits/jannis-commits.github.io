---
title: Creating Arrays
type: code
runtime: any
check: tests
xp: 15
---
There are several ways to forge an array:

```python
import numpy as np

a = np.array([3, 1, 4])        # from a list
z = np.zeros(4)                # [0. 0. 0. 0.]
o = np.ones(3)                 # [1. 1. 1.]
r = np.arange(0, 10, 2)        # [0 2 4 6 8]  (like range, but an array)
l = np.linspace(0, 1, 5)       # [0.   0.25 0.5  0.75 1.  ]  (5 evenly spaced numbers, both ends included)
```

`np.arange(start, stop, step)` stops **before** `stop`, just like `range()`. `np.linspace(start, stop, count)` includes the stop value and lets you say how many numbers you want.

Every array has useful attributes, for example `a.shape`, `a.dtype` (the element type) and `a.size`.

## Task

Create these arrays with the given variable names:

- `potions`: the array `[5, 10, 15, 20]` built from a list.
- `empty_slots`: an array of **6 zeros**.
- `evens`: the even numbers from 2 up to and including 20, using `np.arange`.
- `ramp`: 5 evenly spaced numbers from 0 to 100 (both included), using `np.linspace`.

```python starter
import numpy as np

potions = None
empty_slots = None
evens = None
ramp = None
```

```python solution
import numpy as np

potions = np.array([5, 10, 15, 20])
empty_slots = np.zeros(6)
evens = np.arange(2, 21, 2)
ramp = np.linspace(0, 100, 5)
```

```python tests
import numpy as np


def test_potions():
    assert isinstance(potions, np.ndarray), "potions must be a NumPy array (use np.array)"
    assert potions.tolist() == [5, 10, 15, 20], "potions should be [5, 10, 15, 20]"


def test_empty_slots():
    assert isinstance(empty_slots, np.ndarray) and empty_slots.shape == (6,), "empty_slots should be an array with 6 elements"
    assert not empty_slots.any(), "empty_slots must contain only zeros"


def test_evens():
    assert isinstance(evens, np.ndarray), "evens must be a NumPy array (use np.arange)"
    assert evens.tolist() == [2, 4, 6, 8, 10, 12, 14, 16, 18, 20], "evens should be 2, 4, ..., 20 (remember: arange stops before the stop value)"


def test_ramp():
    assert isinstance(ramp, np.ndarray), "ramp must be a NumPy array (use np.linspace)"
    assert np.allclose(ramp, [0, 25, 50, 75, 100]), "ramp should be [0, 25, 50, 75, 100]"
```

## Hints
- `np.array([5, 10, 15, 20])` and `np.zeros(6)` are the easy ones.
- `np.arange(2, 21, 2)`: the stop value 21 is excluded, so 20 is the last element.
- `np.linspace(0, 100, 5)`: the third argument is *how many* numbers, not the step.
