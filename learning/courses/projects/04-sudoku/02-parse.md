---
title: Reading the Grid
type: code
runtime: any
check: tests
xp: 20
---
A computer cannot look at a Sudoku, so we must describe it with data. The natural choice is a **list of lists**: a list of 9 rows, and every row is a list of 9 numbers. An empty square is stored as `0`.

```python
grid = [
    [5, 3, 0, 0, 7, 0, 0, 0, 0],
    [6, 0, 0, 1, 9, 5, 0, 0, 0],
    # ... 7 more rows
]
print(grid[0][1])   # 3: row 0, column 1
```

The first index is the **row**, the second is the **column**. Always `grid[row][column]`.

## From a string to a grid

Puzzles are shared as one long string with 81 characters, row after row. The clues are digits, empty squares are `.` or `0`. To cut out row number `r`, use a slice:

```python
puzzle = "530070000600195000..."
r = 1
print(puzzle[r * 9:(r + 1) * 9])   # 600195000
```

Row 0 is characters 0 to 8, row 1 is characters 9 to 17, and so on.

## Task

Write **`parse_puzzle(puzzle)`**, which returns the 9×9 list of lists of integers, with `0` for every `.` or `0` in the string.

It must also guard against nonsense. Raise a `ValueError` if the string does not have exactly 81 characters, or if it contains a character that is not a digit or a dot.

**Careful:** `[[0] * 9] * 9` does *not* make 9 separate rows, it makes 9 names for the *same* row. Build each row as a fresh list.

The starter has the `EASY` puzzle (the famous example from Wikipedia) for you to experiment with.

```python starter
EASY = "530070000600195000098000060800060003400803001700020006060000280000419005000080079"


def parse_puzzle(puzzle):
    # TODO: build a 9x9 list of lists of ints, 0 for empty squares
    pass
```

```python solution
EASY = "530070000600195000098000060800060003400803001700020006060000280000419005000080079"


def parse_puzzle(puzzle):
    if len(puzzle) != 81:
        raise ValueError("a puzzle needs exactly 81 characters")
    grid = []
    for r in range(9):
        row = []
        for ch in puzzle[r * 9:(r + 1) * 9]:
            if ch == ".":
                row.append(0)
            elif ch in "0123456789":
                row.append(int(ch))
            else:
                raise ValueError("unexpected character: " + ch)
        grid.append(row)
    return grid
```

```python tests
def test_shape():
    grid = parse_puzzle(EASY)
    assert isinstance(grid, list) and len(grid) == 9, "The grid should be a list of 9 rows"
    for r, row in enumerate(grid):
        assert isinstance(row, list) and len(row) == 9, f"Row {r} should be a list of 9 numbers, got {row!r}"


def test_values():
    grid = parse_puzzle(EASY)
    assert grid[0] == [5, 3, 0, 0, 7, 0, 0, 0, 0], f"Row 0 should be [5, 3, 0, 0, 7, 0, 0, 0, 0], got {grid[0]}"
    assert grid[2] == [0, 9, 8, 0, 0, 0, 0, 6, 0], f"Row 2 should be [0, 9, 8, 0, 0, 0, 0, 6, 0], got {grid[2]}"
    assert grid[8] == [0, 0, 0, 0, 8, 0, 0, 7, 9], f"Row 8 should be [0, 0, 0, 0, 8, 0, 0, 7, 9], got {grid[8]}"


def test_entries_are_ints():
    grid = parse_puzzle(EASY)
    assert all(isinstance(n, int) for row in grid for n in row), "Every square should be an int (use int(ch)), not a string"


def test_dots_and_zeros_are_the_same():
    dots = "5.3" + "." * 78
    zeros = "503" + "0" * 78
    assert parse_puzzle(dots) == parse_puzzle(zeros), "'.' and '0' should both become 0"
    assert parse_puzzle(dots)[0][:3] == [5, 0, 3], "'5.3...' should start with [5, 0, 3]"


def test_all_empty():
    assert parse_puzzle("." * 81) == [[0] * 9 for _ in range(9)], "81 dots should give a grid of zeros"


def test_rows_are_independent():
    grid = parse_puzzle("." * 81)
    grid[0][0] = 7
    assert grid[1][0] == 0, "Changing one square changed another row too. Build every row as its own new list"


def test_wrong_length_raises():
    for bad in ("", "123", EASY[:80], EASY + "0"):
        try:
            parse_puzzle(bad)
        except ValueError:
            continue
        assert False, f"A puzzle with {len(bad)} characters should raise a ValueError"


def test_bad_character_raises():
    bad = "x" + EASY[1:]
    try:
        parse_puzzle(bad)
    except ValueError:
        return
    assert False, "A puzzle containing a letter should raise a ValueError"
```

## Hints
- Start with `grid = []`. For each `r` in `range(9)`, build a new `row = []`, fill it from `puzzle[r * 9:(r + 1) * 9]`, and `append` the row to `grid`.
- Convert each character: `0` for `"."`, otherwise `int(ch)`. Because `int("0")` is already `0`, only the dot needs a special case.
- Check the length first: `if len(puzzle) != 81: raise ValueError("...")`. For a bad character, test `ch in "0123456789"`.
