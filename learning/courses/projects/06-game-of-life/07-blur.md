---
title: Blurring Pixels
type: code
runtime: any
check: tests
xp: 20
---
Time for the second half of the quest: **images**. A grayscale picture is a 2-D array of floats, usually from `0.0` (black) to `1.0` (white). The guild artist drew a tiny 14 x 14 picture and saved it as `image.txt`: whitespace-separated numbers, one row per line. Load it with:

```python
image = np.loadtxt("image.txt")
```

A **blur** replaces every pixel by the **average of its 3 x 3 neighbourhood**. Bright spots bleed into their surroundings and sharp contrasts get softer. That is the same neighbour idea as the Game of Life, but with averages instead of counts.

For wrap-around the left edge of a photo would blend with the right edge, which looks wrong. So here we use a different edge rule: **copy the edge pixels outward**. `np.pad` adds a border:

```python
padded = np.pad(image, 1, mode="edge")   # (h, w) -> (h + 2, w + 2)
```

Now the 3 x 3 window around pixel `(r, c)` is `padded[r:r + 3, c:c + 3]`. To do all pixels at once, add the 9 **shifted slices** `padded[dy:dy + h, dx:dx + w]` for `dy` and `dx` in `0, 1, 2`, then divide by 9. Each slice is the whole image seen through one position of the window, so one addition processes every pixel.

A constant image stays constant. A lone bright pixel becomes a soft 3 x 3 square of value `1/9`.

## Task

The starter loads the image and has a helper `show_images(images, titles)` that draws grayscale pictures side by side (already written). Write `blur(image)`:

- it returns a new float array of the **same shape**;
- every pixel is the mean of its 3 x 3 neighbourhood;
- at the border, use the edge rule `np.pad(image, 1, mode="edge")`;
- the input image must not be changed.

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
    # TODO: pad with np.pad(..., mode="edge"), add the 9 shifted slices, divide by 9
    pass

image = np.loadtxt("image.txt")
blurred = blur(image)
fig = show_images([image, blurred], ["Original", "Blurred"])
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

image = np.loadtxt("image.txt")
blurred = blur(image)
fig = show_images([image, blurred], ["Original", "Blurred"])
```

```python tests
import numpy as np
import matplotlib.pyplot as plt


def test_shape_and_type():
    img = np.arange(30, dtype=float).reshape(5, 6) / 30
    out = blur(img)
    assert isinstance(out, np.ndarray), f"blur should return an array, got {out!r}"
    assert out.shape == (5, 6), f"The blurred image should keep the shape (5, 6), got {out.shape}"
    assert out.dtype.kind == "f", f"The blurred image should hold floats, not {out.dtype}. Divide by 9 (not //)"


def test_constant_image_unchanged():
    img = np.full((6, 7), 0.4)
    assert np.allclose(blur(img), 0.4), "Blurring a constant image should change nothing (also at the border: use mode='edge')"


def test_single_pixel_spreads():
    img = np.zeros((5, 5))
    img[2, 2] = 9.0
    expected = np.zeros((5, 5))
    expected[1:4, 1:4] = 1.0
    assert np.allclose(blur(img), expected), f"A single pixel of 9.0 should become a 3 x 3 square of 1.0. Got:\n{np.round(blur(img), 2)}"


def test_edge_rule_corner():
    img = np.zeros((4, 4))
    img[0, 0] = 9.0
    out = blur(img)
    assert abs(out[0, 0] - 4.0) < 1e-9, f"With edge padding the corner pixel is counted 4 times in its own window, so out[0, 0] should be 4.0, got {out[0, 0]}"
    assert abs(out[0, 1] - 2.0) < 1e-9 and abs(out[1, 0] - 2.0) < 1e-9, "The neighbours of the corner should get 2.0 each"
    assert abs(out[1, 1] - 1.0) < 1e-9, "The diagonal neighbour of the corner should get 1.0"
    assert out[3, 3] == 0 and out[0, 3] == 0, "Far corners must stay 0: no wrap-around for images"


def test_not_square_and_unchanged():
    img = np.random.default_rng(1).random((3, 8))
    before = img.copy()
    out = blur(img)
    assert out.shape == (3, 8), "A 3 x 8 image should give a 3 x 8 result"
    assert np.array_equal(img, before), "blur must not change the input image"
    manual = np.pad(img, 1, mode="edge")
    r, c = 1, 4
    assert abs(out[r, c] - manual[r:r + 3, c:c + 3].mean()) < 1e-9, "Each pixel should be the mean of its 3 x 3 neighbourhood"


def test_real_image():
    image = np.loadtxt("image.txt")
    out = blur(image)
    assert out.shape == image.shape == (14, 14), "image.txt is 14 x 14"
    assert out.min() >= image.min() - 1e-9 and out.max() <= image.max() + 1e-9, "An average can never be brighter or darker than the original extremes"
    assert 0.1 < out[3, 3] < 0.9, "The sharp corner of the bright square should be softened to a value between 0.1 and 0.9"
    assert abs(out[0, 0] - 0.1) < 1e-9, "The flat dark background in the corner should stay 0.1"


def test_demo_figure():
    fig = plt.gcf()
    assert len(fig.axes) == 2, f"The program should show 2 pictures (original and blurred), found {len(fig.axes)} plots"
    first, second = (np.asarray(ax.images[0].get_array()) for ax in fig.axes)
    assert not np.allclose(first, second), "The second picture should be the blurred one, not a copy of the original"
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
- Setup: `padded = np.pad(image, 1, mode="edge")`, `h, w = image.shape`, `total = np.zeros((h, w))`.
- Loop `for dy in range(3): for dx in range(3):` and add `padded[dy:dy + h, dx:dx + w]` to `total`.
- Return `total / 9`. Check by hand with a single bright pixel: it must spread into a 3 x 3 square.
