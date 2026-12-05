---
title: Finish the Project
type: code
runtime: any
check: tests
xp: 100
boss: true
---
Two worlds, one toolbox: you built a **cellular automaton** and an **image filter**, and both are "look at the neighbours of every cell, all at once". Now we wrap them in tidy, reusable functions and write a **report**, like a real data tool would.

A good report function returns **data**, not printed text. That way the caller decides what to do with it: print it, plot it, test it.

```python
counts = life_report(20, 20, 42, 10)    # a plain list of ints
print(counts)
```

Two small details matter for lists of numbers:

- NumPy numbers print as `np.int64(5)` in recent versions. Wrap counts in `int(...)`: your `count_alive` already does.
- `np.argmax(counts)` returns the **index** of the largest value. If several are equal, it returns the first.

The image pipeline works best in this order: **blur first**, then find edges. A blur smooths away small speckles, so the edge detector only reacts to real outlines.

## Task

Complete the project. Write:

1. `life_report(rows, cols, seed, generations, density=0.3)` starts from `random_grid(rows, cols, seed, density)` and returns a list of `generations + 1` plain ints: the live-cell count at generation 0, 1, ..., `generations`.
2. `busiest_generation(counts)` returns the index of the generation with the most live cells (the first one if there is a tie), as a plain `int`.
3. `process_image(image, level=0.3)` blurs the image and returns the pair `(blurred, edges)`, where `edges` is `find_edges(blurred, level)`.

Then finish the program at the bottom so that it prints exactly these three lines, using a 20 x 20 world with seed 42 and 10 generations, and the image from `image.txt`:

```text
Live cells per generation: [...]
Busiest generation: N
Edge pixels: N
```

`Edge pixels` is the number of 1s in the edge map (as a plain int). Finally draw `show_images([image, blurred, edges], ["Original", "Blurred", "Edges"])` into a figure.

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

def life_report(rows, cols, seed, generations, density=0.3):
    """Live-cell counts: [generation 0, 1, ..., generations] from a seeded random start."""
    # TODO: random_grid, then count_alive before and after every step
    pass

def busiest_generation(counts):
    """Index of the generation with the most live cells (the first one if tied)."""
    # TODO: np.argmax
    pass

def process_image(image, level=0.3):
    """Blur the image, then find edges in the blurred version. Return (blurred, edges)."""
    # TODO
    pass

# TODO: counts = life_report(20, 20, 42, 10), then print the three report lines
# TODO: load image.txt, run process_image, print the edge pixel count, show the figure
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

def life_report(rows, cols, seed, generations, density=0.3):
    """Live-cell counts: [generation 0, 1, ..., generations] from a seeded random start."""
    grid = random_grid(rows, cols, seed, density)
    counts = [count_alive(grid)]
    for _ in range(generations):
        grid = step(grid)
        counts.append(count_alive(grid))
    return counts

def busiest_generation(counts):
    """Index of the generation with the most live cells (the first one if tied)."""
    return int(np.argmax(counts))

def process_image(image, level=0.3):
    """Blur the image, then find edges in the blurred version. Return (blurred, edges)."""
    blurred = blur(image)
    return blurred, find_edges(blurred, level)

counts = life_report(20, 20, 42, 10)
print("Live cells per generation:", counts)
print("Busiest generation:", busiest_generation(counts))

image = np.loadtxt("image.txt")
blurred, edges = process_image(image)
print("Edge pixels:", int(edges.sum()))
fig = show_images([image, blurred, edges], ["Original", "Blurred", "Edges"])
```

```python tests
import numpy as np
import matplotlib.pyplot as plt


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


def _ref_counts(rows, cols, seed, generations, density=0.3):
    cells = (np.random.default_rng(seed).random((rows, cols)) < density).astype(int).tolist()
    counts = [sum(map(sum, cells))]
    for _ in range(generations):
        cells = _ref_step(cells)
        counts.append(sum(map(sum, cells)))
    return counts


def test_program_figure():
    fig = plt.gcf()
    assert len(fig.axes) == 3, f"The program should leave a figure with 3 pictures, found {len(fig.axes)}"
    titles = [ax.get_title() for ax in fig.axes]
    assert titles == ["Original", "Blurred", "Edges"], f"The titles should be Original, Blurred, Edges but they are {titles}"


def test_report_matches_reference():
    for args in [(20, 20, 42, 10), (12, 12, 7, 5), (9, 15, 3, 6, 0.5), (6, 6, 1, 8, 0.2)]:
        got = life_report(*args)
        assert got == _ref_counts(*args), f"life_report{args} should give {_ref_counts(*args)}, got {got}"


def test_report_shape_and_types():
    counts = life_report(10, 10, 5, 4)
    assert isinstance(counts, list) and len(counts) == 5, f"life_report(..., generations=4) should return a list of 5 counts, got {counts!r}"
    assert all(type(c) is int for c in counts), "The counts should be plain Python ints (they print as np.int64(...) otherwise). Wrap them in int()"
    assert life_report(10, 10, 5, 0) == [count_alive(random_grid(10, 10, 5))], "With 0 generations the report holds only the starting count"


def test_report_edge_cases():
    assert life_report(8, 8, 1, 3, density=0) == [0, 0, 0, 0], "An empty world stays empty"
    assert life_report(5, 5, 1, 2, density=1)[0] == 25, "A full 5 x 5 world starts with 25 live cells"
    assert life_report(10, 10, 9, 3) == life_report(10, 10, 9, 3), "The same seed must give the same report"


def test_busiest_generation():
    assert busiest_generation([3, 7, 7, 2]) == 1, "The first of the busiest generations wins ties: index 1"
    assert busiest_generation([5]) == 0, "A single count is the busiest: index 0"
    assert busiest_generation([1, 2, 3, 9]) == 3, "[1, 2, 3, 9] has its peak at index 3"
    assert type(busiest_generation([1, 2])) is int, "Return a plain int: int(np.argmax(...))"


def test_process_image_shapes():
    image = np.loadtxt("image.txt")
    result = process_image(image)
    assert isinstance(result, tuple) and len(result) == 2, "process_image should return the pair (blurred, edges)"
    blurred, edges = result
    assert blurred.shape == edges.shape == image.shape, "Both results should have the shape of the image"
    assert np.allclose(blurred, blur(image)), "The first result should be the blurred image"
    assert set(np.unique(edges)) <= {0, 1}, "The second result should be a 0/1 edge map"


def test_process_image_edges_of_a_step():
    img = np.zeros((8, 8))
    img[:, 4:] = 1.0
    blurred, edges = process_image(img, level=0.5)
    assert edges.tolist() == [[0, 0, 0, 1, 1, 0, 0, 0]] * 8, f"A blurred step between columns 3 and 4 should give edges in columns 3 and 4 at level 0.5. Got:\n{edges}"
    _, loose = process_image(img, level=0.3)
    assert loose.sum() > edges.sum(), "A lower level should find more edge pixels"


def test_process_image_flat():
    blurred, edges = process_image(np.full((6, 6), 0.5))
    assert np.allclose(blurred, 0.5) and not edges.any(), "A flat image stays flat and has no edges"


def test_program_output():
    counts = _ref_counts(20, 20, 42, 10)
    assert f"Live cells per generation: {counts}" in OUTPUT, f"The program should print 'Live cells per generation: {counts}'"
    best = counts.index(max(counts))
    assert f"Busiest generation: {best}" in OUTPUT, f"The program should print 'Busiest generation: {best}'"
    image = np.loadtxt("image.txt")
    n = int(process_image(image)[1].sum())
    assert f"Edge pixels: {n}" in OUTPUT, f"The program should print 'Edge pixels: {n}'"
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
- `life_report`: `grid = random_grid(rows, cols, seed, density)`, `counts = [count_alive(grid)]`, then `for _ in range(generations): grid = step(grid); counts.append(count_alive(grid))`.
- `busiest_generation`: `return int(np.argmax(counts))`. `process_image`: `blurred = blur(image)` then `return blurred, find_edges(blurred, level)`.
- At the bottom: `counts = life_report(20, 20, 42, 10)`, `print("Live cells per generation:", counts)`, and so on. Load the picture with `np.loadtxt("image.txt")` and print `int(edges.sum())`.
