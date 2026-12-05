---
title: A Grid of Cells
type: code
runtime: any
check: tests
xp: 15
---
Our world is a **2-D NumPy array** of integers: `1` means a living cell, `0` a dead one. Index it as `grid[row, col]`. NumPy lets us treat the whole board as one object, with no loops over cells.

```python
import numpy as np

grid = np.zeros((3, 4), dtype=int)   # 3 rows, 4 columns, all dead
grid[1, 2] = 1                       # bring one cell to life
print(grid)
print(grid.sum())                    # 1 -> the number of living cells
```

Why `0` and `1` rather than `False` and `True`? Because then **counting** is just adding: `grid.sum()` is the number of live cells, and later we can add neighbouring grids together.

For random starting boards we use a seeded generator, so the "random" board is the same on every run:

```python
rng = np.random.default_rng(42)
noise = rng.random((3, 4))           # floats in [0, 1)
alive = noise < 0.3                  # True for about 30% of the cells
print(alive.astype(int))             # True/False -> 1/0
```

`rng.random(shape)` gives numbers in `[0, 1)`. Comparing with `density` is `True` for that fraction of cells. `.astype(int)` turns the booleans into 0/1.

## Task

Write three functions:

1. `empty_grid(rows, cols)` returns an integer array of zeros with that shape.
2. `random_grid(rows, cols, seed, density=0.3)` returns a 0/1 integer array. Use `rng = np.random.default_rng(seed)` and `rng.random((rows, cols)) < density`. The same seed must give the same grid. A density of `0` gives no live cells and `1` gives all of them.
3. `count_alive(grid)` returns the number of live cells as a plain Python `int`.

```python starter
import numpy as np

def empty_grid(rows, cols):
    """A rows x cols grid of dead cells (0)."""
    # TODO: an integer array of zeros
    pass

def random_grid(rows, cols, seed, density=0.3):
    """A grid where each cell is alive (1) with probability `density`."""
    # TODO: rng = np.random.default_rng(seed); compare rng.random((rows, cols)) with density
    pass

def count_alive(grid):
    """How many cells are alive? Return a plain int."""
    # TODO
    pass

grid = random_grid(8, 8, 42)
print(grid)
print("Alive:", count_alive(grid))
```

```python solution
import numpy as np

def empty_grid(rows, cols):
    """A rows x cols grid of dead cells (0)."""
    return np.zeros((rows, cols), dtype=int)

def random_grid(rows, cols, seed, density=0.3):
    """A grid where each cell is alive (1) with probability `density`."""
    rng = np.random.default_rng(seed)
    return (rng.random((rows, cols)) < density).astype(int)

def count_alive(grid):
    """How many cells are alive? Return a plain int."""
    return int(grid.sum())

grid = random_grid(8, 8, 42)
print(grid)
print("Alive:", count_alive(grid))
```

```python tests
import numpy as np


def test_empty_grid():
    g = empty_grid(3, 4)
    assert isinstance(g, np.ndarray), f"empty_grid should return a NumPy array, got {g!r}"
    assert g.shape == (3, 4), f"empty_grid(3, 4) should have shape (3, 4), got {g.shape}"
    assert g.dtype.kind in "iu", f"Use an integer array (dtype=int), not {g.dtype}"
    assert not g.any(), "Every cell of an empty grid is 0"
    assert empty_grid(1, 1).tolist() == [[0]], "empty_grid(1, 1) should be [[0]]"


def test_random_grid_shape_and_values():
    g = random_grid(6, 9, 1)
    assert isinstance(g, np.ndarray) and g.shape == (6, 9), "random_grid(6, 9, 1) should be an array of shape (6, 9)"
    assert g.dtype.kind in "iu", f"random_grid should hold integers 0/1, not {g.dtype}. Use .astype(int)"
    assert set(np.unique(g)) <= {0, 1}, "random_grid should only contain 0 and 1"


def test_random_grid_seed():
    a = random_grid(10, 10, 7)
    b = random_grid(10, 10, 7)
    assert np.array_equal(a, b), "The same seed should give the same grid. Create the generator with np.random.default_rng(seed) inside the function"
    c = random_grid(10, 10, 8)
    assert not np.array_equal(a, c), "Different seeds should give different grids"


def test_density():
    assert not random_grid(8, 8, 3, 0).any(), "density=0 should give no live cells"
    assert random_grid(8, 8, 3, 1).all(), "density=1 should make every cell alive"
    n = random_grid(40, 40, 5, 0.5).sum()
    assert 650 < n < 950, f"density=0.5 on a 40 x 40 grid should give about 800 live cells, got {n}"
    n = random_grid(30, 30, 5).sum()
    assert 150 < n < 400, f"The default density 0.3 on a 30 x 30 grid should give about 270 live cells, got {n}"


def test_count_alive():
    g = np.array([[1, 0, 1], [0, 0, 1]])
    assert count_alive(g) == 3, "count_alive([[1, 0, 1], [0, 0, 1]]) should be 3"
    assert type(count_alive(g)) is int, "Return a plain int: wrap the sum in int(...)"
    assert count_alive(empty_grid(4, 4)) == 0, "An empty grid has 0 live cells"
    assert count_alive(random_grid(5, 5, 1, 1)) == 25, "A fully alive 5 x 5 grid has 25 live cells"


def test_demo_output():
    g = random_grid(8, 8, 42)
    assert f"Alive: {int(g.sum())}" in OUTPUT, f"The program should print 'Alive: {int(g.sum())}'"
```

## Hints
- `np.zeros((rows, cols), dtype=int)` makes the empty grid. The shape goes in as one tuple.
- Random grid: `rng = np.random.default_rng(seed)`, then `(rng.random((rows, cols)) < density).astype(int)`.
- `grid.sum()` adds all cells, but it returns a NumPy integer. Wrap it: `int(grid.sum())`.
