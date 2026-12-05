---
title: Broadcasting Rules
type: code
runtime: any
check: tests
xp: 15
---
Broadcasting is not limited to single numbers. NumPy can also combine arrays of **different shapes**, following two simple rules. Compare the shapes from the **right-hand end**, one dimension at a time:

1. Two dimensions are compatible if they are **equal**, or one of them is **1**.
2. A missing dimension (on the left) counts as **1**.

Dimensions of size 1 are stretched to match the other side:

```python
import numpy as np

col = np.array([[1], [2], [3]])         # shape (3, 1)
row = np.array([[10, 20, 30, 40]])      # shape (1, 4)

print(col + row)
# [[11 21 31 41]
#  [12 22 32 42]
#  [13 23 33 43]]        <- shape (3, 4)
```

`(3, 1)` and `(1, 4)` stretch into `(3, 4)`: every row value meets every column value, like a multiplication table.

A mismatch is an error. Shapes `(3,)` and `(4,)` cannot be combined, since neither side is 1:

```python
np.array([1, 2, 3]) * np.array([1, 2, 3, 4])   # ValueError
```

To turn a flat array into a column, reshape it: `levels.reshape(3, 1)` has shape `(3, 1)`.

## Task

`levels` has 3 numbers and `bases` has 4. Build a table of all 12 products:

- `levels_col`: `levels` reshaped to a **column**, shape `(3, 1)`
- `table`: `levels_col * bases`, which should have shape `(3, 4)`

```python starter
import numpy as np

levels = np.array([1, 2, 3])
bases = np.array([10, 20, 30, 40])

levels_col = None
table = None
```

```python solution
import numpy as np

levels = np.array([1, 2, 3])
bases = np.array([10, 20, 30, 40])

levels_col = levels.reshape(3, 1)
table = levels_col * bases
```

```python tests
import numpy as np


def test_levels_col():
    assert isinstance(levels_col, np.ndarray), "levels_col must be a NumPy array"
    assert levels_col.shape == (3, 1), f"levels_col should have shape (3, 1), got {levels_col.shape}"
    assert levels_col.tolist() == [[1], [2], [3]], "levels_col should hold 1, 2, 3 as a column"


def test_table_shape():
    assert isinstance(table, np.ndarray), "table must be a NumPy array"
    assert table.shape == (3, 4), f"table should have shape (3, 4), got {table.shape}"


def test_table_values():
    assert table.tolist() == [[10, 20, 30, 40], [20, 40, 60, 80], [30, 60, 90, 120]], "table should be the multiplication table: row i is levels[i] * bases"
```

## Hints
- `levels.reshape(3, 1)` turns 3 numbers into 3 rows of 1 column.
- Then multiply the column by `bases`. The shapes `(3, 1)` and `(4,)` broadcast to `(3, 4)`.
- You do not need loops, and you do not need to reshape `bases`.
