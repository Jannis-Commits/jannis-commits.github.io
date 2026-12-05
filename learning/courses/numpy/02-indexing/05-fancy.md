---
title: Fancy Indexing
type: code
runtime: any
check: tests
xp: 15
---
What if the elements you want are not neighbours? Pass a **list of indices** inside the brackets. This is called *fancy indexing*, and it picks exactly those seats, in exactly that order:

```python
import numpy as np

power = np.array([40, 15, 90, 62, 7, 55])

print(power[[0, 2, 5]])   # [40 90 55]
print(power[[5, 4, 3]])   # [55  7 62]   (any order you like)
print(power[[1, 1, 1]])   # [15 15 15]   (repeats are fine)
```

Notice the **double brackets**: the outer ones are the indexing, the inner ones are the Python list of seats.

It works on rows of a 2-D array, too:

```python
grid = np.arange(12).reshape(4, 3)
print(grid[[0, 3]])       # rows 0 and 3
```

Unlike a slice, fancy indexing always produces a **new** array (a copy).

## Task

Using the arrays below, fill in:

- `picked`: the elements of `power` at indices `0`, `2` and `5`
- `reordered`: the elements of `power` at indices `5`, `4`, `3` (in that order)
- `outer_rows`: rows `0` and `3` of `grid`

```python starter
import numpy as np

power = np.array([40, 15, 90, 62, 7, 55])
grid = np.arange(12).reshape(4, 3)

picked = None
reordered = None
outer_rows = None
```

```python solution
import numpy as np

power = np.array([40, 15, 90, 62, 7, 55])
grid = np.arange(12).reshape(4, 3)

picked = power[[0, 2, 5]]
reordered = power[[5, 4, 3]]
outer_rows = grid[[0, 3]]
```

```python tests
import numpy as np


def test_picked():
    assert np.asarray(picked).tolist() == [40, 90, 55], "picked should be [40, 90, 55]. Use power[[0, 2, 5]]"


def test_reordered():
    assert np.asarray(reordered).tolist() == [55, 7, 62], "reordered should be [55, 7, 62]. Use power[[5, 4, 3]]"


def test_outer_rows():
    got = np.asarray(outer_rows)
    assert got.shape == (2, 3), f"outer_rows should have shape (2, 3), got {got.shape}"
    assert got.tolist() == [[0, 1, 2], [9, 10, 11]], "outer_rows should be rows 0 and 3 of grid: [[0, 1, 2], [9, 10, 11]]"
```

## Hints
- The indices go in a list inside the brackets: `power[[0, 2, 5]]`. Two pairs of brackets!
- The result follows the order of your list, so `[5, 4, 3]` walks backwards.
- For rows, use the same trick on the grid: `grid[[0, 3]]`.
