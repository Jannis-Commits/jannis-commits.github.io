---
title: Counting Neighbours
type: code
runtime: any
check: tests
xp: 20
---
To apply the rules we need, for **every cell**, the number of live neighbours. A loop over 400 cells with 8 lookups each would be slow and clumsy. NumPy has a better trick: **shift the whole grid** and add.

`np.roll(grid, shift, axis)` slides the array and wraps the cells that fall off one side back in on the other:

```python
a = np.array([1, 2, 3, 4])
print(np.roll(a, 1))      # [4 1 2 3]
print(np.roll(a, -1))     # [2 3 4 1]
```

For a 2-D grid, `np.roll(grid, (dy, dx), axis=(0, 1))` shifts by `dy` rows and `dx` columns. If you add the 8 grids shifted by every `(dy, dx)` except `(0, 0)`, then **at each position the sum is that cell's neighbour count**. 8 shifted copies, one neat addition.

## The edge rule: wrap-around

What happens at the border, where a neighbour does not exist? We must pick a rule. `np.roll` gives us **wrap-around** (a torus): the left edge touches the right edge, and the top edge touches the bottom. A glider that flies off the right side comes back in on the left. The alternative is a *dead border* (everything outside counts as dead), which needs padding. We choose wrap-around, because it is the shortest code and nothing can ever "fall off" the world.

```python
g = np.zeros((4, 4), dtype=int)
g[0, 0] = 1
# the corner cell is a neighbour of (0, 1), (1, 0), (1, 1), and also of
# the cells on the far edges: (0, 3), (3, 0), (3, 3), (1, 3), (3, 1)
```

## Task

Write `count_neighbours(grid)`. It returns an integer array of the same shape, where each entry is the number of live cells among the 8 neighbours of that position (a cell does **not** count itself). Edges wrap around.

The program at the bottom puts one live cell in the corner of a 5 x 5 grid and prints its neighbour counts. Look where the 1s show up!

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
    # TODO: add up 8 shifted copies of the grid with np.roll
    pass

grid = empty_grid(5, 5)
grid[0, 0] = 1
print(count_neighbours(grid))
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

grid = empty_grid(5, 5)
grid[0, 0] = 1
print(count_neighbours(grid))
```

```python tests
import numpy as np


def _reference(grid):
    """Slow but obvious: wrap-around neighbour count with loops."""
    rows, cols = grid.shape
    out = [[0] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            for dr in (-1, 0, 1):
                for dc in (-1, 0, 1):
                    if (dr, dc) != (0, 0):
                        out[r][c] += int(grid[(r + dr) % rows, (c + dc) % cols])
    return out


def test_shape_and_type():
    g = random_grid(4, 6, 1)
    n = count_neighbours(g)
    assert isinstance(n, np.ndarray), f"count_neighbours should return a NumPy array, got {n!r}"
    assert n.shape == (4, 6), f"The result should have the same shape as the grid (4, 6), got {n.shape}"


def test_single_cell_in_the_middle():
    g = np.zeros((5, 5), dtype=int)
    g[2, 2] = 1
    expected = np.zeros((5, 5), dtype=int)
    expected[1:4, 1:4] = 1
    expected[2, 2] = 0
    assert count_neighbours(g).tolist() == expected.tolist(), "One live cell in the middle: its 8 neighbours each count 1, the cell itself counts 0"


def test_corner_wraps_around():
    g = np.zeros((5, 5), dtype=int)
    g[0, 0] = 1
    n = count_neighbours(g)
    ones = sorted((int(r), int(c)) for r, c in zip(*np.nonzero(n)))
    assert ones == sorted([(0, 1), (1, 0), (1, 1), (0, 4), (4, 0), (4, 4), (1, 4), (4, 1)]), f"A live cell in the corner (0, 0) should also count for the cells on the opposite edges (wrap-around). Cells with a neighbour count: {ones}"
    assert n[0, 0] == 0, "A cell is not its own neighbour"


def test_all_alive_and_all_dead():
    assert (count_neighbours(np.ones((6, 6), dtype=int)) == 8).all(), "In a full grid every cell has 8 live neighbours"
    assert not count_neighbours(np.zeros((6, 6), dtype=int)).any(), "In an empty grid every count is 0"


def test_random_grids_match_reference():
    for seed, (r, c) in enumerate([(5, 5), (3, 5), (8, 4), (10, 10), (3, 3)], start=1):
        g = (np.random.default_rng(seed).random((r, c)) < 0.4).astype(int)
        assert count_neighbours(g).tolist() == _reference(g), f"Wrong neighbour counts for this {r} x {c} grid:\n{g}"


def test_input_unchanged():
    g = random_grid(6, 6, 3)
    before = g.copy()
    count_neighbours(g)
    assert np.array_equal(g, before), "count_neighbours must not change the grid it is given"


def test_demo_output():
    assert OUTPUT.count("1") >= 8, "The demo should print the neighbour counts: eight cells with a 1"
```

## Hints
- Start with `total = np.zeros(grid.shape, dtype=int)`. Then loop `for dy in (-1, 0, 1):` and `for dx in (-1, 0, 1):`, and skip `(0, 0)`.
- Inside the loops: `total += np.roll(grid, (dy, dx), axis=(0, 1))`. The direction does not matter, because you visit all 8 offsets.
- Return `total`. If the corner test fails, check that you roll over BOTH axes: `axis=(0, 1)`.
