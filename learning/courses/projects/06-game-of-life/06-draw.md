---
title: Drawing Generations
type: code
runtime: any
check: tests
xp: 20
---
Numbers in a grid are hard to read, so let's draw them. `plt.imshow(array)` turns a 2-D array into an image, one pixel per cell. With `cmap="Greys"`, 0 is white and 1 is black: live cells are dark squares.

```python
import matplotlib.pyplot as plt

fig, ax = plt.subplots()
ax.imshow(grid, cmap="Greys")
ax.set_title("Generation 0")
ax.axis("off")                  # hide the axis numbers
```

`plt.subplots(1, 4)` makes a figure with one row of four plots, and returns `fig` and an array `axes`. There is one gotcha: with `plt.subplots(1, 1)` you get a **single** Axes instead of an array. Pass `squeeze=False` to always get a 2-D array of Axes, so that `axes[0][i]` works for any count.

```python
fig, axes = plt.subplots(1, 3, squeeze=False)
axes[0][2].imshow(grid)         # row 0, plot number 2
```

In PyQuest you do not call `plt.show()`: the figure is caught and displayed under the editor. The check inspects `fig` itself, so make sure your function **returns the figure**. Each axes keeps its image, and you can read the data back with `ax.images[0].get_array()`.

## Task

Add `import matplotlib.pyplot as plt` (in the starter) and write `draw_generations(grid, count)`. It draws `count` generations next to each other in **one figure** and returns that figure:

- plot number `i` shows generation `i` (generation 0 is `grid` itself), drawn with `ax.imshow(..., cmap="Greys")`;
- each plot has the title `"Generation 0"`, `"Generation 1"`, and so on;
- it works for `count == 1` too, and it does not change the grid that was passed in.

The program at the bottom draws four generations of a glider.

```python starter
import numpy as np
import matplotlib.pyplot as plt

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

def draw_generations(grid, count):
    """Draw `count` generations side by side (Generation 0, 1, ...). Return the figure."""
    # TODO: plt.subplots(1, count, squeeze=False), then imshow + set_title + step() in a loop
    pass

glider = place(empty_grid(8, 8), GLIDER, 0, 0)
fig = draw_generations(glider, 4)
```

```python solution
import numpy as np
import matplotlib.pyplot as plt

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

def draw_generations(grid, count):
    """Draw `count` generations side by side (Generation 0, 1, ...). Return the figure."""
    fig, axes = plt.subplots(1, count, squeeze=False, figsize=(2 * count, 2))
    for i in range(count):
        ax = axes[0][i]
        ax.imshow(grid, cmap="Greys")
        ax.set_title(f"Generation {i}")
        ax.axis("off")
        grid = step(grid)
    return fig

glider = place(empty_grid(8, 8), GLIDER, 0, 0)
fig = draw_generations(glider, 4)
```

```python tests
import numpy as np
import matplotlib.pyplot as plt


def _glider():
    return place(np.zeros((8, 8), dtype=int), GLIDER, 0, 0)


def test_program_drew_a_figure():
    fig = plt.gcf()
    assert len(fig.axes) == 4, f"The program at the bottom should leave a figure with 4 plots, found {len(fig.axes)}"
    assert all(ax.images for ax in fig.axes), "Every plot should show an image made with imshow"


def test_returns_figure_with_right_number_of_plots():
    for count in (1, 2, 4, 6):
        fig = draw_generations(_glider(), count)
        assert fig is not None, "draw_generations must return the figure (return fig)"
        assert len(fig.axes) == count, f"draw_generations(grid, {count}) should create {count} plots, found {len(fig.axes)}"
        plt.close(fig)


def test_each_plot_shows_its_generation():
    g = _glider()
    fig = draw_generations(g, 5)
    for i, ax in enumerate(fig.axes):
        assert len(ax.images) == 1, f"Plot {i} should hold exactly one image (use ax.imshow)"
        shown = np.asarray(ax.images[0].get_array()).tolist()
        assert shown == run(g, i).tolist(), f"Plot {i} should show generation {i}. It shows:\n{np.array(shown)}"
    plt.close(fig)


def test_titles():
    fig = draw_generations(_glider(), 3)
    titles = [ax.get_title() for ax in fig.axes]
    assert titles == ["Generation 0", "Generation 1", "Generation 2"], f"The titles should be 'Generation 0', 'Generation 1', ... but they are {titles}"
    plt.close(fig)


def test_single_generation():
    g = _glider()
    fig = draw_generations(g, 1)
    assert len(fig.axes) == 1, "count=1 should give one plot (hint: plt.subplots(..., squeeze=False))"
    assert np.asarray(fig.axes[0].images[0].get_array()).tolist() == g.tolist(), "With count=1 the plot shows the starting grid"
    plt.close(fig)


def test_grid_unchanged():
    g = _glider()
    before = g.copy()
    plt.close(draw_generations(g, 4))
    assert np.array_equal(g, before), "draw_generations must not change the grid you pass in"
```

## Hints
- `fig, axes = plt.subplots(1, count, squeeze=False)` gives a 2-D array of Axes. The plot for generation `i` is `axes[0][i]`.
- In a loop over `range(count)`: `ax.imshow(grid, cmap="Greys")`, `ax.set_title(f"Generation {i}")`, then `grid = step(grid)` to move on. Rebinding `grid` does not touch the caller's array.
- Do not forget `return fig` at the end.
