---
title: The Empty Grid
type: code
runtime: any
check: tests
xp: 15
---
Every map starts as a solid block of rock. In Python, a 2-D grid is a **list of lists**: the outer list holds the rows, and each inner list holds the cells of one row. We read a cell as `grid[y][x]`: first the row (`y`, going down), then the column (`x`, going right).

```python
row = ["#", "#", "#"]
grid = [row, row]          # looks fine...
grid[0][0] = " "
print(grid)                # [[' ', '#', '#'], [' ', '#', '#']]  oops, both rows changed!
```

Both rows are the **same list object**, so changing one changes the other. The shortcut `[["#"] * 3] * 2` has the same trap. The safe way is a list comprehension that builds a **fresh row** every time:

```python
grid = [["#"] * 3 for _ in range(2)]
grid[0][0] = " "
print(grid)                # [[' ', '#', '#'], ['#', '#', '#']]
```

`["#"] * 3` is fine for one row, because strings are immutable. The danger only starts when you repeat a list that is itself inside another list.

## Task

The starter defines two constants, `WALL = "#"` and `FLOOR = " "`. Write `make_grid(width, height)`: it returns a grid with `height` rows and `width` columns, every cell a `WALL`. Each row must be its own list.

The last lines of the starter print a 12 x 4 block of rock.

```python starter
WALL = "#"
FLOOR = " "

def make_grid(width, height):
    """Return a grid with `height` rows and `width` columns, every cell WALL."""
    # TODO: build a list of lists (careful: every row must be its own list!)
    pass

grid = make_grid(12, 4)
for row in grid:
    print("".join(row))
```

```python solution
WALL = "#"
FLOOR = " "

def make_grid(width, height):
    """Return a grid with `height` rows and `width` columns, every cell WALL."""
    return [[WALL] * width for _ in range(height)]

grid = make_grid(12, 4)
for row in grid:
    print("".join(row))
```

```python tests
def test_size():
    g = make_grid(5, 3)
    assert isinstance(g, list), f"make_grid(5, 3) should return a list, got {g!r}"
    assert len(g) == 3, f"make_grid(5, 3) should have 3 rows (the height), got {len(g)}"
    assert all(len(row) == 5 for row in g), "every row of make_grid(5, 3) should have 5 cells (the width)"


def test_all_walls():
    g = make_grid(7, 4)
    assert all(cell == "#" for row in g for cell in row), "every cell should be the wall character '#'"


def test_wide_and_tall():
    g = make_grid(10, 2)
    assert (len(g), len(g[0])) == (2, 10), "make_grid(10, 2) should have 2 rows of 10 cells"
    g = make_grid(2, 10)
    assert (len(g), len(g[0])) == (10, 2), "make_grid(2, 10) should have 10 rows of 2 cells"


def test_rows_are_independent():
    g = make_grid(4, 3)
    g[0][0] = " "
    assert g[1][0] == "#" and g[2][0] == "#", "Changing one cell changed other rows too. Build a NEW row for each row, for example with a list comprehension"
    assert g[0] is not g[1], "Rows must be separate lists, not the same list repeated"


def test_empty_height():
    assert make_grid(5, 0) == [], "make_grid(5, 0) has no rows, so it should be []"


def test_demo_output():
    lines = OUTPUT.strip("\n").split("\n")
    assert lines == ["############"] * 4, f"The program should print 4 lines of 12 '#', got {OUTPUT!r}"
```

## Hints
- A list comprehension builds one value per loop turn: `[... for _ in range(height)]`. Put the row you want to repeat in front of the `for`.
- One row of `width` walls is `[WALL] * width`. Use exactly that as the value in the comprehension, so every turn creates a new row.
- Full shape: `return [[WALL] * width for _ in range(height)]`.
