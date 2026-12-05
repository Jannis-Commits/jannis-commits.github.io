---
title: "Boss: The Tile Mosaic"
type: code
runtime: any
check: tests
xp: 45
boss: true
---
The castle floor needs a new mosaic! The royal tiler gives you small 2x2 tiles, and you must glue them into a big pattern and then check the result. Everything you learned in this chapter comes into play: `np.array`, `np.hstack`, `np.vstack`, `np.split` and `ravel`.

A tile with colors `a` and `b` looks like this:

```python
[[a, b],
 [b, a]]
```

Repeating this tile 3 times to the right gives a strip of shape `(2, 6)`, and stacking such strips gives a grid.

## Task

Write these functions:

- `make_tile(a, b)` returns the 2x2 array `[[a, b], [b, a]]`.
- `tile_row(tile, n)` returns `tile` repeated `n` times **side by side**, shape `(2, 2*n)`.
- `mosaic(tile, rows, cols)` returns a grid made of `rows` strips (each strip has `cols` tiles), stacked **vertically**. For a 2x2 tile the shape is `(2*rows, 2*cols)`.
- `top_and_bottom(grid)` splits `grid` into two equal halves (top and bottom) and returns them as a list of two arrays.
- `as_strip(grid)` returns all the cells of `grid` as one flat 1-D array, row by row.

```python starter
import numpy as np


def make_tile(a, b):
    pass


def tile_row(tile, n):
    pass


def mosaic(tile, rows, cols):
    pass


def top_and_bottom(grid):
    pass


def as_strip(grid):
    pass
```

```python solution
import numpy as np


def make_tile(a, b):
    return np.array([[a, b], [b, a]])


def tile_row(tile, n):
    return np.hstack([tile] * n)


def mosaic(tile, rows, cols):
    strip = tile_row(tile, cols)
    return np.vstack([strip] * rows)


def top_and_bottom(grid):
    return np.split(grid, 2, axis=0)


def as_strip(grid):
    return grid.ravel()
```

```python tests
import numpy as np


def test_make_tile():
    got = np.asarray(make_tile(1, 2))
    assert got.shape == (2, 2), f"make_tile should return a 2x2 array, got shape {got.shape}"
    assert got.tolist() == [[1, 2], [2, 1]], "make_tile(1, 2) should be [[1, 2], [2, 1]]"
    assert np.asarray(make_tile(0, 7)).tolist() == [[0, 7], [7, 0]], "make_tile(0, 7) should be [[0, 7], [7, 0]]"


def test_tile_row():
    tile = np.array([[1, 2], [2, 1]])
    got = np.asarray(tile_row(tile, 3))
    assert got.shape == (2, 6), f"tile_row(tile, 3) should have shape (2, 6), got {got.shape}"
    assert got.tolist() == [[1, 2, 1, 2, 1, 2], [2, 1, 2, 1, 2, 1]], "tile_row should repeat the tile side by side"
    assert np.asarray(tile_row(tile, 1)).tolist() == tile.tolist(), "tile_row(tile, 1) is just the tile"


def test_mosaic():
    tile = np.array([[1, 2], [2, 1]])
    got = np.asarray(mosaic(tile, 2, 3))
    assert got.shape == (4, 6), f"mosaic(tile, 2, 3) should have shape (4, 6), got {got.shape}"
    expected = [[1, 2, 1, 2, 1, 2],
                [2, 1, 2, 1, 2, 1],
                [1, 2, 1, 2, 1, 2],
                [2, 1, 2, 1, 2, 1]]
    assert got.tolist() == expected, "mosaic should repeat the tile pattern in both directions"
    assert np.asarray(mosaic(tile, 3, 1)).shape == (6, 2), "mosaic(tile, 3, 1) should have shape (6, 2): 3 rows of 1 tile"


def test_top_and_bottom():
    grid = np.arange(24).reshape(4, 6)
    parts = top_and_bottom(grid)
    assert len(parts) == 2, f"top_and_bottom should return 2 arrays, got {len(parts)}"
    assert parts[0].tolist() == grid[:2].tolist(), "the first part should be the top half (rows 0 and 1)"
    assert parts[1].tolist() == grid[2:].tolist(), "the second part should be the bottom half (rows 2 and 3)"


def test_as_strip():
    grid = np.array([[1, 2, 3], [4, 5, 6]])
    got = np.asarray(as_strip(grid))
    assert got.shape == (6,), f"as_strip should be 1-D with 6 elements, got shape {got.shape}"
    assert got.tolist() == [1, 2, 3, 4, 5, 6], "as_strip should read the grid row by row"
```

## Hints
- `make_tile`: just `np.array([[a, b], [b, a]])`.
- `[tile] * n` is a Python list holding `n` copies of the tile. Pass it straight to `np.hstack(...)`.
- `mosaic` is two steps: build one strip with `tile_row`, then `np.vstack([strip] * rows)`.
- `np.split(grid, 2, axis=0)` cuts the rows into two halves (and `axis=0` is also the default). `.ravel()` or `.flatten()` flattens.
