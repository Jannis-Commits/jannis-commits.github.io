---
title: "Boss: The Treasure Grid"
type: code
runtime: any
check: tests
xp: 45
boss: true
---
The cartographers of the guild have drawn a map of the Sunken Vault: a 2-D array where each cell holds the **gold** buried there. Your mission is to extract regions and cells, using every trick from this chapter.

```python
vault = np.arange(30).reshape(5, 6)   # 5 rows, 6 columns
```

Here is the toolbox:

```python
grid[0, -1]          # one cell
grid[1:-1, 1:-1]     # everything except the outer border
grid[:, -1]          # the last column
grid[[0, 4]]         # chosen rows
grid.copy()          # an independent copy
```

## Task

Write these functions. Each takes a 2-D array `grid`:

- `corners(grid)` returns a 1-D array of the four corner cells, in the order top-left, top-right, bottom-left, bottom-right.
- `inner(grid)` returns the grid **without its outer border** (drop the first and last row and the first and last column).
- `last_column(grid)` returns the last column.
- `pick_rows(grid, rows)` returns only the rows whose indices are in the list `rows`.
- `loot_center(grid)` returns a **copy** of `grid` in which the inner region (as in `inner`) is set to `0`. The original `grid` must stay untouched!

```python starter
import numpy as np


def corners(grid):
    pass


def inner(grid):
    pass


def last_column(grid):
    pass


def pick_rows(grid, rows):
    pass


def loot_center(grid):
    pass
```

```python solution
import numpy as np


def corners(grid):
    return np.array([grid[0, 0], grid[0, -1], grid[-1, 0], grid[-1, -1]])


def inner(grid):
    return grid[1:-1, 1:-1]


def last_column(grid):
    return grid[:, -1]


def pick_rows(grid, rows):
    return grid[rows]


def loot_center(grid):
    result = grid.copy()
    result[1:-1, 1:-1] = 0
    return result
```

```python tests
import numpy as np

VAULT = np.arange(30).reshape(5, 6)


def test_corners():
    got = np.asarray(corners(VAULT))
    assert got.tolist() == [0, 5, 24, 29], f"corners should be [0, 5, 24, 29] (top-left, top-right, bottom-left, bottom-right), got {got.tolist()}"


def test_inner():
    got = np.asarray(inner(VAULT))
    assert got.shape == (3, 4), f"inner should have shape (3, 4), got {got.shape}"
    assert got.tolist() == [[7, 8, 9, 10], [13, 14, 15, 16], [19, 20, 21, 22]], "inner should be rows 1-3 and columns 1-4"


def test_last_column():
    got = np.asarray(last_column(VAULT))
    assert got.tolist() == [5, 11, 17, 23, 29], f"last_column should be [5, 11, 17, 23, 29], got {got.tolist()}"


def test_pick_rows():
    got = np.asarray(pick_rows(VAULT, [0, 4]))
    assert got.shape == (2, 6), f"pick_rows(grid, [0, 4]) should have shape (2, 6), got {got.shape}"
    assert got.tolist() == [[0, 1, 2, 3, 4, 5], [24, 25, 26, 27, 28, 29]], "pick_rows(grid, [0, 4]) should return rows 0 and 4"
    assert np.asarray(pick_rows(VAULT, [3, 3])).tolist() == [[18, 19, 20, 21, 22, 23]] * 2, "rows may repeat: pick_rows(grid, [3, 3]) gives row 3 twice"


def test_loot_center():
    data = VAULT.copy()
    got = np.asarray(loot_center(data))
    assert got.shape == (5, 6), "loot_center should keep the full shape (5, 6)"
    assert got[1:-1, 1:-1].tolist() == [[0] * 4] * 3, "the inner region must be all zeros"
    assert got[0].tolist() == [0, 1, 2, 3, 4, 5], "the border must be kept: row 0 should stay [0, 1, 2, 3, 4, 5]"
    assert got[:, -1].tolist() == [5, 11, 17, 23, 29], "the last column (border) must be kept"


def test_loot_center_original_intact():
    data = VAULT.copy()
    loot_center(data)
    assert data.tolist() == VAULT.tolist(), "loot_center must work on a copy: the original grid was changed!"
```

## Hints
- `corners`: build a list of the four cells, e.g. `np.array([grid[0, 0], grid[0, -1], ...])`.
- Dropping the border from both ends is `1:-1` in each direction: `grid[1:-1, 1:-1]`.
- `pick_rows` is fancy indexing: `grid[rows]`.
- For `loot_center`, first `result = grid.copy()`, then assign to a slice: `result[1:-1, 1:-1] = 0`, and return `result`. Assigning `0` to a slice sets every cell in it.
