---
title: Rows, Columns and Cells
type: code
runtime: any
check: tests
xp: 15
---
A 2-D array is a table. To reach one **cell** you give the row and the column, separated by a comma, inside a single pair of brackets:

```python
import numpy as np

dungeon = np.array([[1,  2,  3,  4],
                    [5,  6,  7,  8],
                    [9, 10, 11, 12]])

print(dungeon[1, 2])     # 7   (row 1, column 2)
print(dungeon[-1, -1])   # 12  (last row, last column)
print(dungeon[2])        # [ 9 10 11 12]   (a whole row)
print(dungeon[:, 1])     # [ 2  6 10]      (a whole column)
```

Notes:

- `dungeon[1, 2]` is **not** the same as `dungeon[1][2]` (though that happens to work too, it builds a temporary row first). The comma form is the NumPy way.
- Giving only one number picks a whole **row**.
- A lone `:` means "everything along this direction". So `dungeon[:, 1]` reads "all rows, column 1": a whole column.

## Task

Using the `dungeon` array, fill in:

- `cell`: the value at row `1`, column `2`
- `last_row`: the whole last row (use a negative index)
- `corner`: the bottom-right cell, using two negative indices
- `second_col`: the whole column at index `1`

```python starter
import numpy as np

dungeon = np.array([[1,  2,  3,  4],
                    [5,  6,  7,  8],
                    [9, 10, 11, 12]])

cell = None
last_row = None
corner = None
second_col = None
```

```python solution
import numpy as np

dungeon = np.array([[1,  2,  3,  4],
                    [5,  6,  7,  8],
                    [9, 10, 11, 12]])

cell = dungeon[1, 2]
last_row = dungeon[-1]
corner = dungeon[-1, -1]
second_col = dungeon[:, 1]
```

```python tests
import numpy as np


def test_cell():
    assert cell == 7, "cell should be dungeon[1, 2], which is 7"


def test_last_row():
    assert np.asarray(last_row).tolist() == [9, 10, 11, 12], "last_row should be the whole last row [9, 10, 11, 12]"


def test_corner():
    assert corner == 12, "corner should be dungeon[-1, -1], which is 12"


def test_second_col():
    assert np.asarray(second_col).tolist() == [2, 6, 10], "second_col should be the whole column 1: [2, 6, 10]. Use dungeon[:, 1]"
```

## Hints
- Row first, then column: `dungeon[1, 2]`.
- A single index like `dungeon[-1]` gives the entire last row.
- For a column, say "all rows" with a colon: `dungeon[:, 1]`.
