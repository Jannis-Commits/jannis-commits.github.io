---
title: Splitting Arrays
type: code
runtime: any
check: tests
xp: 15
---
Chopping an array into pieces is the opposite of stacking. `np.split` returns a **list** of arrays. There are two ways to say where to cut.

**An equal number of pieces** (the length must divide evenly):

```python
import numpy as np

a = np.arange(12)

np.split(a, 3)
# [array([0, 1, 2, 3]), array([4, 5, 6, 7]), array([ 8,  9, 10, 11])]
```

**A list of cut positions** (indices where a new piece begins):

```python
parts = np.split(a, [2, 5])
# cuts before index 2 and before index 5:
# [array([0, 1]), array([2, 3, 4]), array([ 5,  6,  7,  8,  9, 10, 11])]
```

For 2-D arrays, `axis` says which direction to cut. The default `axis=0` cuts the rows apart, `axis=1` cuts the columns apart:

```python
g = np.arange(12).reshape(3, 4)
left, right = np.split(g, 2, axis=1)    # two blocks of shape (3, 2)
```

Since the result is a list, you can unpack it into variables, as above.

## Task

Fill in:

- `thirds`: `arr` split into **3 equal pieces**
- `parts`: `arr` cut at positions `2` and `5` (three pieces of sizes 2, 3 and 7)
- `left` and `right`: `grid` cut into two halves **side by side** (cut the columns)

```python starter
import numpy as np

arr = np.arange(12)
grid = np.arange(12).reshape(3, 4)

thirds = None
parts = None
left = None
right = None
```

```python solution
import numpy as np

arr = np.arange(12)
grid = np.arange(12).reshape(3, 4)

thirds = np.split(arr, 3)
parts = np.split(arr, [2, 5])
left, right = np.split(grid, 2, axis=1)
```

```python tests
import numpy as np


def test_thirds():
    assert len(thirds) == 3, f"thirds should hold 3 pieces, got {len(thirds)}"
    assert [p.tolist() for p in thirds] == [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11]], "thirds should be [0..3], [4..7], [8..11]"


def test_parts():
    assert len(parts) == 3, f"parts should hold 3 pieces, got {len(parts)}"
    assert [p.tolist() for p in parts] == [[0, 1], [2, 3, 4], [5, 6, 7, 8, 9, 10, 11]], "parts should be cut before index 2 and before index 5"


def test_left_right():
    assert left.shape == (3, 2) and right.shape == (3, 2), f"left and right should both have shape (3, 2), got {left.shape} and {right.shape}"
    assert left.tolist() == [[0, 1], [4, 5], [8, 9]], "left should be the first two columns"
    assert right.tolist() == [[2, 3], [6, 7], [10, 11]], "right should be the last two columns"
```

## Hints
- `np.split(arr, 3)` means "3 equal pieces". `np.split(arr, [2, 5])` means "cut at these positions".
- Cutting the columns of a 2-D array needs `axis=1`.
- A list of two pieces can be unpacked directly: `left, right = np.split(...)`.
