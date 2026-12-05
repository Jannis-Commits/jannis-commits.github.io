---
title: Finding Edges
type: code
runtime: any
check: tests
xp: 20
---
An **edge** is a place where brightness changes quickly: the border of the bright square against the dark background. To find it, measure the change.

Compare a pixel's two neighbours on opposite sides:

- `gx = right neighbour - left neighbour` (change in the x direction),
- `gy = lower neighbour - upper neighbour` (change in the y direction).

In flat areas both are about `0`. Across a vertical edge `gx` is big. Across a horizontal edge `gy` is big. The overall strength is `sqrt(gx**2 + gy**2)`, called the **gradient magnitude**.

With a padded image, "right neighbour of every pixel" is just a shifted slice. This is the same slicing trick as in the blur:

```python
padded = np.pad(image, 1, mode="edge")
right = padded[1:-1, 2:]     # shifted one column to the left: each pixel's right neighbour
left = padded[1:-1, :-2]
gx = right - left
```

These two differences are tiny **difference kernels**, `[-1, 0, 1]` sideways and the same vertical. They work like the 3 x 3 mean filter, just with other weights.

Finally a **threshold** turns the strengths into a clean picture: edge (`1`) where the gradient is larger than a level, background (`0`) elsewhere. `(values > level).astype(int)` is all it takes.

## Task

Write three functions on top of the blur code:

1. `gradient(image)` returns an array of the same shape with `sqrt(gx**2 + gy**2)` for every pixel, where `gx` and `gy` are the differences described above. Pad with `mode="edge"` so a flat border gives 0.
2. `threshold(values, level)` returns an int array: `1` where `values > level` (strictly), else `0`.
3. `find_edges(image, level=0.3)` combines them: gradient first, then threshold.

The program at the bottom draws the blurred image's edge map next to the blur. The edges of the bright square should show up as an outline.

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
    fig, axes = plt.subplots(1, count, squeeze=False, figsize=(2 * count, 2))
    for i in range(count):
        ax = axes[0][i]
        ax.imshow(grid, cmap="Greys")
        ax.set_title(f"Generation {i}")
        ax.axis("off")
        grid = step(grid)
    return fig

def show_images(images, titles):
    """Show images side by side in grayscale (0 = black, 1 = white). Return the figure."""
    fig, axes = plt.subplots(1, len(images), squeeze=False, figsize=(3 * len(images), 3))
    for ax, img, title in zip(axes[0], images, titles):
        ax.imshow(img, cmap="gray", vmin=0, vmax=1)
        ax.set_title(title)
        ax.axis("off")
    return fig

def blur(image):
    """3x3 mean filter. Border pixels use copies of the edge pixels."""
    padded = np.pad(image, 1, mode="edge")
    h, w = image.shape
    total = np.zeros((h, w))
    for dy in range(3):
        for dx in range(3):
            total += padded[dy:dy + h, dx:dx + w]
    return total / 9

def gradient(image):
    """How fast does the brightness change at every pixel? (sqrt(gx**2 + gy**2))"""
    # TODO: pad, then gx = right neighbour - left neighbour, gy = lower - upper
    pass

def threshold(values, level):
    """1 where values > level, else 0 (an int array)."""
    # TODO
    pass

def find_edges(image, level=0.3):
    """A 0/1 map of the edges in the image."""
    # TODO: gradient, then threshold
    pass

image = np.loadtxt("image.txt")
blurred = blur(image)
edges = find_edges(blurred)
fig = show_images([image, blurred, edges], ["Original", "Blurred", "Edges"])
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

def show_images(images, titles):
    """Show images side by side in grayscale (0 = black, 1 = white). Return the figure."""
    fig, axes = plt.subplots(1, len(images), squeeze=False, figsize=(3 * len(images), 3))
    for ax, img, title in zip(axes[0], images, titles):
        ax.imshow(img, cmap="gray", vmin=0, vmax=1)
        ax.set_title(title)
        ax.axis("off")
    return fig

def blur(image):
    """3x3 mean filter. Border pixels use copies of the edge pixels."""
    padded = np.pad(image, 1, mode="edge")
    h, w = image.shape
    total = np.zeros((h, w))
    for dy in range(3):
        for dx in range(3):
            total += padded[dy:dy + h, dx:dx + w]
    return total / 9

def gradient(image):
    """How fast does the brightness change at every pixel? (sqrt(gx**2 + gy**2))"""
    padded = np.pad(image, 1, mode="edge")
    gx = padded[1:-1, 2:] - padded[1:-1, :-2]
    gy = padded[2:, 1:-1] - padded[:-2, 1:-1]
    return np.sqrt(gx ** 2 + gy ** 2)

def threshold(values, level):
    """1 where values > level, else 0 (an int array)."""
    return (values > level).astype(int)

def find_edges(image, level=0.3):
    """A 0/1 map of the edges in the image."""
    return threshold(gradient(image), level)

image = np.loadtxt("image.txt")
blurred = blur(image)
edges = find_edges(blurred)
fig = show_images([image, blurred, edges], ["Original", "Blurred", "Edges"])
```

```python tests
import numpy as np
import matplotlib.pyplot as plt


def _step_image():
    img = np.zeros((5, 5))
    img[:, 3:] = 1.0
    return img


def test_gradient_flat():
    g = gradient(np.full((4, 6), 0.7))
    assert g.shape == (4, 6), f"gradient should keep the shape (4, 6), got {g.shape}"
    assert np.allclose(g, 0), "A flat image has no change anywhere, so the gradient is 0 everywhere (also at the border: pad with mode='edge')"


def test_gradient_vertical_edge():
    g = gradient(_step_image())
    expected_row = [0, 0, 1, 1, 0]
    assert np.allclose(g, np.tile(expected_row, (5, 1))), f"For a step from 0 to 1 between columns 2 and 3 the gradient is 1 in columns 2 and 3, 0 elsewhere. Got:\n{np.round(g, 2)}"


def test_gradient_horizontal_edge():
    g = gradient(_step_image().T)
    expected = np.tile(np.array([0, 0, 1, 1, 0])[:, None], (1, 5))
    assert np.allclose(g, expected), f"The same step turned sideways should give rows 2 and 3 = 1. Got:\n{np.round(g, 2)}"


def test_gradient_single_pixel():
    img = np.zeros((5, 5))
    img[2, 2] = 1.0
    g = gradient(img)
    expected = np.zeros((5, 5))
    expected[2, 1] = expected[2, 3] = expected[1, 2] = expected[3, 2] = 1.0
    assert np.allclose(g, expected), f"A lone bright pixel should give 1 at its four direct neighbours and 0 at itself. Got:\n{np.round(g, 2)}"


def test_gradient_diagonal_uses_sqrt():
    img = np.zeros((5, 5))
    img[:, :] = np.arange(5)[None, :] + np.arange(5)[:, None]       # brightness grows to the lower right
    g = gradient(img)
    assert abs(g[2, 2] - np.sqrt(8)) < 1e-9, f"Inside a slope with gx = 2 and gy = 2 the gradient is sqrt(2**2 + 2**2) = {np.sqrt(8):.3f}, got {g[2, 2]:.3f}"


def test_gradient_input_unchanged():
    img = np.random.default_rng(0).random((6, 6))
    before = img.copy()
    gradient(img)
    assert np.array_equal(img, before), "gradient must not change the image"


def test_threshold():
    vals = np.array([[0.1, 0.5], [0.9, 0.5]])
    out = threshold(vals, 0.5)
    assert out.tolist() == [[0, 0], [1, 0]], f"threshold(vals, 0.5) should only be 1 where the value is strictly greater than 0.5, got {out.tolist()}"
    assert out.dtype.kind in "iu", f"threshold should return integers, not {out.dtype}"
    assert threshold(vals, 5).tolist() == [[0, 0], [0, 0]], "A level above every value gives all 0"
    assert threshold(vals, -1).tolist() == [[1, 1], [1, 1]], "A level below every value gives all 1"
    assert vals.tolist() == [[0.1, 0.5], [0.9, 0.5]], "threshold must not change its input"


def test_find_edges():
    out = find_edges(_step_image(), 0.5)
    assert out.tolist() == [[0, 0, 1, 1, 0]] * 5, f"The edge of the step image should be columns 2 and 3. Got:\n{out}"
    assert not find_edges(np.full((5, 5), 0.3)).any(), "A flat image has no edges"
    loose = find_edges(_step_image(), 0.0).sum()
    strict = find_edges(_step_image(), 0.9).sum()
    assert loose >= strict, "A lower level should never find fewer edges than a higher one"


def test_real_image_edges():
    image = np.loadtxt("image.txt")
    edges = find_edges(blur(image))
    assert set(np.unique(edges)) <= {0, 1}, "The edge map should only contain 0 and 1"
    assert edges.sum() > 20, "The bright square should produce an outline of edge pixels"
    assert edges[0, 0] == 0 and edges[6, 6] == 0, "Flat areas (the corner and the inside of the square) are not edges"
    assert edges[3:10, 2:11].sum() > 0 and edges[6, 2] == 1, "The left side of the square (column 2, row 6) should be an edge"


def test_demo_figure():
    fig = plt.gcf()
    assert len(fig.axes) == 3, f"The program should show 3 pictures, found {len(fig.axes)} plots"
    titles = [ax.get_title() for ax in fig.axes]
    assert titles == ["Original", "Blurred", "Edges"], f"The titles should be Original, Blurred, Edges but they are {titles}"
```

```text file:image.txt
0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1
0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1
0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1
0.1 0.1 0.1 0.9 0.9 0.9 0.9 0.9 0.9 0.9 0.1 0.1 0.1 0.1
0.1 0.1 0.1 0.9 0.9 0.9 0.9 0.9 0.9 0.9 0.1 0.1 0.1 0.1
0.1 0.1 0.1 0.9 0.9 0.9 0.9 0.9 0.9 0.9 0.1 0.1 0.1 0.1
0.1 0.1 0.1 0.9 0.9 0.9 0.9 0.9 0.9 0.9 0.1 0.1 0.1 0.1
0.1 0.1 0.1 0.9 0.9 0.9 0.9 0.9 0.9 0.9 0.1 0.1 0.1 0.1
0.1 0.1 0.1 0.9 0.9 0.9 0.9 0.9 0.9 0.9 0.1 0.1 0.1 0.1
0.1 0.1 0.1 0.9 0.9 0.9 0.9 0.9 0.9 0.9 0.1 0.1 0.1 0.1
0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1
0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.5 0.5 0.1
0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.5 0.5 0.1
0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1
```

## Hints
- `padded = np.pad(image, 1, mode="edge")`. Then `gx = padded[1:-1, 2:] - padded[1:-1, :-2]` (right minus left) and `gy = padded[2:, 1:-1] - padded[:-2, 1:-1]` (lower minus upper). Both have the same shape as `image`.
- `return np.sqrt(gx ** 2 + gy ** 2)`.
- `threshold`: `(values > level).astype(int)`. `find_edges` is `threshold(gradient(image), level)`.
