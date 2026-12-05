---
title: reshape()
type: code
runtime: any
check: tests
xp: 15
---
`reshape` re-deals the **same numbers** into a new shape. The total count must stay the same: 12 numbers can become `(3, 4)`, `(2, 6)`, `(6, 2)`, `(12, 1)` … but never `(5, 3)`.

```python
import numpy as np

nums = np.arange(12)              # [0 1 2 ... 11], shape (12,)

grid = nums.reshape(3, 4)
# [[ 0  1  2  3]
#  [ 4  5  6  7]
#  [ 8  9 10 11]]
```

Numbers are laid out **row by row**. Lazy trick: let NumPy work out one dimension for you by writing `-1`:

```python
nums.reshape(2, -1)    # shape (2, 6): "2 rows, and whatever fits"
nums.reshape(-1, 3)    # shape (4, 3): "3 columns, as many rows as needed"
nums.reshape(-1, 1)    # shape (12, 1): a single column
```

Only **one** dimension may be `-1`. If the numbers do not fit, you get a `ValueError: cannot reshape array of size 12 into shape (5,3)`.

Like slices, `reshape` usually returns a **view**: the numbers are shared with the original.

## Task

Using `nums` (the numbers 0 to 11), fill in:

- `grid`: shape `(3, 4)`
- `wide`: **2 rows**, with the column count worked out by NumPy using `-1`
- `column`: a single column, shape `(12, 1)`, using `-1`

```python starter
import numpy as np

nums = np.arange(12)

grid = None
wide = None
column = None
```

```python solution
import numpy as np

nums = np.arange(12)

grid = nums.reshape(3, 4)
wide = nums.reshape(2, -1)
column = nums.reshape(-1, 1)
```

```python tests
import numpy as np


def test_grid():
    assert isinstance(grid, np.ndarray), "grid must be a NumPy array"
    assert grid.shape == (3, 4), f"grid should have shape (3, 4), got {grid.shape}"
    assert grid[1].tolist() == [4, 5, 6, 7], "grid row 1 should be [4, 5, 6, 7]"


def test_wide():
    assert isinstance(wide, np.ndarray), "wide must be a NumPy array"
    assert wide.shape == (2, 6), f"wide should have shape (2, 6), got {wide.shape}"
    assert wide[1].tolist() == [6, 7, 8, 9, 10, 11], "wide row 1 should be [6, 7, 8, 9, 10, 11]"


def test_column():
    assert isinstance(column, np.ndarray), "column must be a NumPy array"
    assert column.shape == (12, 1), f"column should have shape (12, 1), got {column.shape}"
    assert column[:, 0].tolist() == list(range(12)), "column should hold 0..11"
```

## Hints
- `nums.reshape(3, 4)`: rows first, then columns.
- `-1` means "work this one out for me": `nums.reshape(2, -1)` gives 2 rows and 6 columns.
- For the column, you want any number of rows and exactly 1 column: `nums.reshape(-1, 1)`.
