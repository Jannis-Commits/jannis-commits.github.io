---
title: Universal Functions
type: code
runtime: any
check: tests
xp: 15
---
NumPy ships with a big spellbook of functions that act on **every element** of an array. They are called **ufuncs** (universal functions):

```python
import numpy as np

x = np.array([-4.0, 9.0, 2.5])

print(np.abs(x))        # [4.  9.  2.5]
print(np.sqrt([1, 4, 9, 16]))   # [1. 2. 3. 4.]
print(np.round([2.345, 7.891], 1))   # [2.3 7.9]
print(np.floor(x))      # [-4.  9.  2.]   (round down)
print(np.ceil(x))       # [-4.  9.  3.]   (round up)
print(np.maximum(x, 0)) # [0.  9.  2.5]   (compare with 0 element-wise)
```

Handy members of the family: `np.sqrt`, `np.abs`, `np.round(arr, decimals)`, `np.floor`, `np.ceil`, `np.exp`, `np.log`, `np.sin`, `np.cos`, and the two-array ones `np.maximum` / `np.minimum`.

Compare with the `math` module: `math.sqrt` only accepts a single number, whereas `np.sqrt` takes a whole array and returns a whole array.

## Task

Use ufuncs (not loops) to fill in:

- `distances`: the absolute values of `offsets`
- `roots`: the square roots of `areas`
- `rounded`: `weights` rounded to **1 decimal place**
- `rounded_up`: `weights` rounded **up** to whole numbers

```python starter
import numpy as np

offsets = np.array([-3, 4, -1, 0, -7])
areas = np.array([1, 4, 9, 16, 25])
weights = np.array([2.345, 7.891, 3.14159])

distances = None
roots = None
rounded = None
rounded_up = None
```

```python solution
import numpy as np

offsets = np.array([-3, 4, -1, 0, -7])
areas = np.array([1, 4, 9, 16, 25])
weights = np.array([2.345, 7.891, 3.14159])

distances = np.abs(offsets)
roots = np.sqrt(areas)
rounded = np.round(weights, 1)
rounded_up = np.ceil(weights)
```

```python tests
import numpy as np


def test_distances():
    assert np.asarray(distances).tolist() == [3, 4, 1, 0, 7], "distances should be the absolute values [3, 4, 1, 0, 7]. Use np.abs"


def test_roots():
    assert np.allclose(roots, [1, 2, 3, 4, 5]), "roots should be [1, 2, 3, 4, 5]. Use np.sqrt"


def test_rounded():
    assert np.allclose(rounded, [2.3, 7.9, 3.1]), "rounded should be [2.3, 7.9, 3.1]. Use np.round(weights, 1)"


def test_rounded_up():
    assert np.allclose(rounded_up, [3, 8, 4]), "rounded_up should be [3, 8, 4]. Use np.ceil"
```

## Hints
- All of these live in the `np.` namespace and take the array as the first argument.
- `np.round(weights, 1)` keeps one decimal place.
- `np.ceil` rounds **up** to the next whole number, `np.floor` rounds down.
