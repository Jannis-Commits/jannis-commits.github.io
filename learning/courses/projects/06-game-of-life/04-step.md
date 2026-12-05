---
title: One Generation
type: code
runtime: any
check: tests
xp: 20
---
Now the rules. We want the next generation **for all cells at once**, so we use **boolean masks**: arrays of `True`/`False` the same shape as the grid.

```python
n = count_neighbours(grid)
alive = grid == 1            # mask: which cells are alive now
born = ~alive & (n == 3)     # dead AND exactly 3 neighbours
survives = alive & ((n == 2) | (n == 3))
```

Three operators build masks:

- `&` means **and**, `|` means **or**, `~` means **not**. (Python's `and`, `or`, `not` do not work on arrays.)
- Each comparison needs **its own parentheses**, because `&` and `|` bind tighter than `==`. Write `(n == 2) | (n == 3)`, never `n == 2 | n == 3`.

A cell is alive in the next generation if it is **born or survives**. `np.where(condition, a, b)` picks `a` where the condition is `True` and `b` elsewhere, which turns the mask into a 0/1 grid:

```python
next_grid = np.where(born | survives, 1, 0)
```

The important thing: `step` must **return a new grid** and leave the old one alone, because every cell has to be judged by the *old* board.

## Task

Write `step(grid)`. It returns the next generation as a new 0/1 integer array of the same shape, using `count_neighbours` and the rules:

- a live cell with 2 or 3 live neighbours stays alive;
- a dead cell with exactly 3 live neighbours comes alive;
- every other cell is dead in the next generation.

The program at the bottom prints a blinker and its next two generations.

```python starter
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

def count_neighbours(grid):
    """For every cell, count its live neighbours (8 directions, edges wrap around)."""
    total = np.zeros(grid.shape, dtype=int)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if (dy, dx) != (0, 0):
                total += np.roll(grid, (dy, dx), axis=(0, 1))
    return total

def step(grid):
    """Return the next generation as a new 0/1 array."""
    n = count_neighbours(grid)
    # TODO: boolean masks for "born" and "survives", then np.where(..., 1, 0)
    pass

grid = empty_grid(5, 5)
grid[2, 1:4] = 1
print(grid)
print(step(grid))
print(step(step(grid)))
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

def count_neighbours(grid):
    """For every cell, count its live neighbours (8 directions, edges wrap around)."""
    total = np.zeros(grid.shape, dtype=int)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if (dy, dx) != (0, 0):
                total += np.roll(grid, (dy, dx), axis=(0, 1))
    return total

def step(grid):
    """Return the next generation as a new 0/1 array."""
    n = count_neighbours(grid)
    alive = grid == 1
    born = ~alive & (n == 3)
    survives = alive & ((n == 2) | (n == 3))
    return np.where(born | survives, 1, 0)

grid = empty_grid(5, 5)
grid[2, 1:4] = 1
print(grid)
print(step(grid))
print(step(step(grid)))
```

```python tests
import numpy as np


def _ref_step(cells):
    R, C = len(cells), len(cells[0])
    new = []
    for r in range(R):
        row = []
        for c in range(C):
            n = sum(cells[(r + dr) % R][(c + dc) % C] for dr in (-1, 0, 1) for dc in (-1, 0, 1) if (dr, dc) != (0, 0))
            row.append(1 if n == 3 or (cells[r][c] == 1 and n == 2) else 0)
        new.append(row)
    return new


def test_blinker():
    g = np.zeros((5, 5), dtype=int)
    g[2, 1:4] = 1
    vertical = np.zeros((5, 5), dtype=int)
    vertical[1:4, 2] = 1
    assert step(g).tolist() == vertical.tolist(), f"A horizontal blinker should turn vertical, got:\n{step(g)}"
    assert step(vertical).tolist() == g.tolist(), "A vertical blinker should turn horizontal again"


def test_block_is_stable():
    g = np.zeros((6, 6), dtype=int)
    g[2:4, 2:4] = 1
    assert step(g).tolist() == g.tolist(), "A 2 x 2 block never changes"


def test_lonely_cell_dies():
    g = np.zeros((5, 5), dtype=int)
    g[2, 2] = 1
    assert not step(g).any(), "A cell with no neighbours dies"
    assert not step(np.zeros((5, 5), dtype=int)).any(), "An empty world stays empty"


def test_birth_and_crowding():
    g = np.zeros((7, 7), dtype=int)
    g[2, 2] = g[2, 4] = g[4, 3] = 1          # three cells around (3, 3)
    assert step(g)[3, 3] == 1, "A dead cell with exactly 3 live neighbours is born"
    g[3, 3] = 1                               # now (3, 3) is alive...
    g[4, 2] = 1                               # ...and has 4 live neighbours
    assert count_neighbours(g)[3, 3] == 4 and step(g)[3, 3] == 0, "A live cell with 4 live neighbours dies of crowding"


def test_survival():
    g = np.zeros((7, 7), dtype=int)
    g[3, 3] = g[3, 4] = 1                     # (3, 3) has 1 neighbour -> dies
    assert step(g)[3, 3] == 0, "A live cell with 1 live neighbour dies"
    g[3, 2] = 1                               # (3, 3) now has 2 neighbours -> survives
    assert step(g)[3, 3] == 1, "A live cell with 2 live neighbours survives"


def test_random_boards_match_reference():
    for seed, (r, c) in enumerate([(6, 6), (5, 9), (12, 12), (8, 3)], start=1):
        g = (np.random.default_rng(seed).random((r, c)) < 0.4).astype(int)
        assert step(g).tolist() == _ref_step(g.tolist()), f"Wrong next generation for this {r} x {c} board:\n{g}"


def test_returns_new_int_array():
    g = random_grid(6, 6, 2)
    before = g.copy()
    out = step(g)
    assert isinstance(out, np.ndarray) and out.shape == g.shape, "step should return an array of the same shape"
    assert out.dtype.kind in "iu", f"step should return 0/1 integers, not {out.dtype}. np.where(mask, 1, 0) does that"
    assert set(np.unique(out)) <= {0, 1}, "step should only contain 0 and 1"
    assert np.array_equal(g, before), "step must not change the grid you pass in"
    assert out is not g, "step must return a new array"
```

## Hints
- `n = count_neighbours(grid)` and `alive = grid == 1` give you two arrays to build masks from.
- `born = ~alive & (n == 3)` and `survives = alive & ((n == 2) | (n == 3))`. Use `&`, `|`, `~` with parentheses, not `and`/`or`/`not`.
- `return np.where(born | survives, 1, 0)`. That gives a fresh 0/1 array and leaves `grid` untouched.
