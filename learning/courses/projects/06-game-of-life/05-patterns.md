---
title: Gliders and Blinkers
type: code
runtime: any
check: tests
xp: 20
---
Some starting shapes have famous behaviour:

| Pattern | Behaviour |
|---|---|
| **block** (2 x 2) | still life: never changes (period 1) |
| **blinker** (1 x 3) | oscillator: flips every generation, repeats after **2** steps |
| **glider** (3 x 3) | spaceship: after **4** steps it looks the same, but sits **one cell down and one cell right** |

We store a pattern as a tiny array. To drop it onto a board we use **slice assignment**: `grid[top:top + h, left:left + w] = pattern` overwrites that rectangle. We do it on a **copy** so the original board survives.

```python
board = np.zeros((6, 6), dtype=int)
stamped = board.copy()
stamped[1:3, 1:3] = np.array([[1, 1], [1, 1]])
```

To check a rule of thumb ("blinker, period 2") we need two helpers:

- `run(grid, generations)` applies `step` that many times;
- `period(grid, max_steps)` steps again and again and reports **after how many steps the board equals the starting board** (use `np.array_equal`). If it never repeats within `max_steps`, it returns `None`.

On our wrap-around world the glider crosses the board and returns home. On an 8 x 8 board that takes 32 steps.

## Task

The three patterns `BLOCK`, `BLINKER` and `GLIDER` are given in the starter. Write:

1. `place(grid, pattern, top, left)` returns a **copy** of `grid` with the pattern stamped in at that position.
2. `run(grid, generations)` returns the grid after that many calls to `step` (`0` generations returns the grid as it is).
3. `period(grid, max_steps=10)` returns the number of steps after which the grid first equals its starting state again, or `None` if that does not happen within `max_steps` steps.

The program at the bottom prints the periods of the blinker and the block, and checks the glider rule.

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
    alive = grid == 1
    born = ~alive & (n == 3)
    survives = alive & ((n == 2) | (n == 3))
    return np.where(born | survives, 1, 0)

BLOCK = np.array([[1, 1],
                  [1, 1]])
BLINKER = np.array([[1, 1, 1]])
GLIDER = np.array([[0, 1, 0],
                   [0, 0, 1],
                   [1, 1, 1]])

def place(grid, pattern, top, left):
    """Return a copy of grid with the pattern stamped in at (top, left)."""
    # TODO: copy the grid, then assign the pattern to a slice of the copy
    pass

def run(grid, generations):
    """Apply step() `generations` times and return the final grid."""
    # TODO
    pass

def period(grid, max_steps=10):
    """After how many steps does the grid look exactly the same again? None if never within max_steps."""
    # TODO: step again and again, compare with the start using np.array_equal
    pass

glider = place(empty_grid(8, 8), GLIDER, 0, 0)
print("Blinker period:", period(place(empty_grid(5, 5), BLINKER, 2, 1)))
print("Block period:", period(place(empty_grid(5, 5), BLOCK, 1, 1)))
moved = np.array_equal(run(glider, 4), np.roll(glider, (1, 1), axis=(0, 1)))
print("Glider moved down-right?", moved)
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

BLOCK = np.array([[1, 1],
                  [1, 1]])
BLINKER = np.array([[1, 1, 1]])
GLIDER = np.array([[0, 1, 0],
                   [0, 0, 1],
                   [1, 1, 1]])

def place(grid, pattern, top, left):
    """Return a copy of grid with the pattern stamped in at (top, left)."""
    new = grid.copy()
    h, w = pattern.shape
    new[top:top + h, left:left + w] = pattern
    return new

def run(grid, generations):
    """Apply step() `generations` times and return the final grid."""
    for _ in range(generations):
        grid = step(grid)
    return grid

def period(grid, max_steps=10):
    """After how many steps does the grid look exactly the same again? None if never within max_steps."""
    current = grid
    for n in range(1, max_steps + 1):
        current = step(current)
        if np.array_equal(current, grid):
            return n
    return None

glider = place(empty_grid(8, 8), GLIDER, 0, 0)
print("Blinker period:", period(place(empty_grid(5, 5), BLINKER, 2, 1)))
print("Block period:", period(place(empty_grid(5, 5), BLOCK, 1, 1)))
moved = np.array_equal(run(glider, 4), np.roll(glider, (1, 1), axis=(0, 1)))
print("Glider moved down-right?", moved)
```

```python tests
import numpy as np


def _board(n=8):
    return np.zeros((n, n), dtype=int)


def test_place():
    g = _board()
    out = place(g, np.array([[1, 1], [1, 0]]), 2, 3)
    expected = _board()
    expected[2, 3] = expected[2, 4] = expected[3, 3] = 1
    assert out.tolist() == expected.tolist(), f"The pattern should be stamped with its top-left corner at row 2, column 3. Got:\n{out}"
    assert not g.any(), "place must work on a copy: the grid you pass in should stay empty"


def test_place_overwrites_with_pattern():
    g = np.ones((5, 5), dtype=int)
    out = place(g, np.array([[0, 0]]), 1, 1)
    assert out[1, 1] == 0 and out[1, 2] == 0 and out.sum() == 23, "The pattern replaces the cells under it (also the zeros of the pattern)"


def test_run():
    g = place(_board(), BLINKER, 3, 2)
    assert run(g, 0).tolist() == g.tolist(), "0 generations should leave the grid as it is"
    assert run(g, 1).tolist() == step(g).tolist(), "run(grid, 1) should be one step"
    assert run(g, 3).tolist() == step(step(step(g))).tolist(), "run(grid, 3) should be three steps"
    assert run(g, 2).tolist() == g.tolist(), "A blinker is back after 2 steps"


def test_glider_moves_after_four_steps():
    g = place(_board(), GLIDER, 0, 0)
    moved = np.roll(g, (1, 1), axis=(0, 1))
    assert run(g, 4).tolist() == moved.tolist(), f"After 4 steps the glider should have moved one cell down and one cell right. Got:\n{run(g, 4)}"
    assert run(g, 8).tolist() == np.roll(g, (2, 2), axis=(0, 1)).tolist(), "After 8 steps the glider should have moved two cells down and right"
    assert run(g, 4).sum() == 5, "A glider always has 5 live cells"


def test_period_of_blinker_and_block():
    assert period(place(_board(5), BLINKER, 2, 1)) == 2, "The blinker has period 2"
    assert period(place(_board(5), BLOCK, 1, 1)) == 1, "The block has period 1 (it never changes)"
    assert period(_board(5)) == 1, "An empty world repeats after 1 step"


def test_period_none_and_limit():
    glider = place(_board(), GLIDER, 0, 0)
    assert period(glider) is None, "The glider does not return within 10 steps (it needs 32 on an 8 x 8 board): period should be None"
    assert period(glider, max_steps=40) == 32, "On an 8 x 8 wrap-around board the glider returns after 32 steps"
    assert period(place(_board(5), BLINKER, 2, 1), max_steps=1) is None, "With max_steps=1 a blinker has not repeated yet: None"


def test_period_keeps_input():
    g = place(_board(), GLIDER, 0, 0)
    before = g.copy()
    period(g)
    assert np.array_equal(g, before), "period must not change the grid you give it"


def test_demo_output():
    assert "Blinker period: 2" in OUTPUT, "The program should print 'Blinker period: 2'"
    assert "Block period: 1" in OUTPUT, "The program should print 'Block period: 1'"
    assert "Glider moved down-right? True" in OUTPUT, "The program should print 'Glider moved down-right? True'"
```

## Hints
- `place`: `new = grid.copy()`, `h, w = pattern.shape`, then `new[top:top + h, left:left + w] = pattern` and `return new`.
- `run` is a loop: `for _ in range(generations): grid = step(grid)`, then `return grid`.
- `period`: keep `current = grid`. In `for n in range(1, max_steps + 1):` set `current = step(current)` and `if np.array_equal(current, grid): return n`. After the loop `return None`.
