---
title: Is This Move Allowed?
type: code
runtime: any
check: tests
xp: 25
---
The whole game is one rule: a digit may be placed in a square only if it does not appear yet in the same **row**, the same **column** or the same **3×3 box**. Everything the solver does later is built on one question, so let us make a function that answers it:

> Can I put `n` into the square at row `r`, column `c`?

## Row and column

The row is simply `grid[r]`, and `n in grid[r]` tells you whether it is there. The column needs a loop, because column `c` is the `c`-th item of every row:

```python
for i in range(9):
    if grid[i][c] == n:
        return False
```

## The box

The nine boxes start at rows 0, 3, 6 and columns 0, 3, 6. A little integer division finds the corner of the box that contains `(r, c)`:

```python
print(4 // 3 * 3)   # 3: row 4 lives in the box that starts at row 3
print(8 // 3 * 3)   # 6
print(2 // 3 * 3)   # 0
```

Then loop over the three rows and three columns starting from that corner.

## Task

Write **`is_valid(grid, r, c, n)`**. It returns `True` if `n` is **not** already in row `r`, column `c`, or the box of `(r, c)`, and `False` otherwise. It only looks, it never changes the grid.

You may assume that the square `(r, c)` itself is empty. Rows, columns and boxes are numbered from `0`.

```python starter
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


def print_grid(grid):
    for r in range(9):
        if r in (3, 6):
            print("------+-------+------")
        groups = []
        for start in (0, 3, 6):
            cells = []
            for n in grid[r][start:start + 3]:
                if n == 0:
                    cells.append(".")
                else:
                    cells.append(str(n))
            groups.append(" ".join(cells))
        print(" | ".join(groups))


def is_valid(grid, r, c, n):
    # TODO: False if n is already in row r, column c or the 3x3 box of (r, c)
    pass


def main():
    print_grid(parse_puzzle(EASY))


if __name__ == "__main__":
    main()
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


def print_grid(grid):
    for r in range(9):
        if r in (3, 6):
            print("------+-------+------")
        groups = []
        for start in (0, 3, 6):
            cells = []
            for n in grid[r][start:start + 3]:
                if n == 0:
                    cells.append(".")
                else:
                    cells.append(str(n))
            groups.append(" ".join(cells))
        print(" | ".join(groups))


def is_valid(grid, r, c, n):
    if n in grid[r]:
        return False
    for i in range(9):
        if grid[i][c] == n:
            return False
    top = r // 3 * 3
    left = c // 3 * 3
    for i in range(top, top + 3):
        for j in range(left, left + 3):
            if grid[i][j] == n:
                return False
    return True


def main():
    print_grid(parse_puzzle(EASY))


if __name__ == "__main__":
    main()
```

```python tests
GRID_SOURCE = "530070000600195000098000060800060003400803001700020006060000280000419005000080079"


def _grid():
    return parse_puzzle(GRID_SOURCE)


def _reference(grid, r, c, n):
    row_cells = [(r, j) for j in range(9)]
    col_cells = [(i, c) for i in range(9)]
    box_cells = [(i, j) for i in range(9) for j in range(9) if i // 3 == r // 3 and j // 3 == c // 3]
    for i, j in row_cells + col_cells + box_cells:
        if grid[i][j] == n:
            return False
    return True


def test_earlier_code_still_works():
    assert parse_puzzle(GRID_SOURCE)[0][:2] == [5, 3], "Keep parse_puzzle"
    assert "5 3 . | . 7 . | . . ." in OUTPUT, "Keep print_grid (the program should still print the grid)"


def test_allowed_move():
    assert is_valid(_grid(), 0, 2, 4) is True, "4 can go into row 0, column 2: is_valid(grid, 0, 2, 4) should be True"
    assert is_valid(_grid(), 0, 2, 1) is True, "1 can go into row 0, column 2"


def test_row_conflict():
    assert is_valid(_grid(), 0, 2, 5) is False, "Row 0 already contains a 5"
    assert is_valid(_grid(), 0, 2, 7) is False, "Row 0 already contains a 7"


def test_column_conflict():
    assert is_valid(_grid(), 0, 3, 8) is False, "Column 3 already contains an 8 (in row 4), so 8 is not allowed at row 0, column 3"
    assert is_valid(_grid(), 0, 3, 4) is False, "Column 3 already contains a 4 (in row 7)"


def test_box_conflict():
    assert is_valid(_grid(), 0, 2, 9) is False, "The top-left box already contains a 9 (row 2, column 1)"
    assert is_valid(_grid(), 0, 2, 6) is False, "The top-left box already contains a 6 (row 1, column 0)"
    assert is_valid(_grid(), 7, 7, 7) is False, "The bottom-right box already contains a 7 (row 8, column 7)"


def test_middle_square():
    grid = _grid()
    assert is_valid(grid, 4, 4, 4) is False, "Row 4 already contains a 4"
    assert is_valid(grid, 4, 4, 7) is False, "Column 4 already contains a 7 (in row 0)"
    assert is_valid(grid, 4, 4, 2) is False, "The middle box already contains a 2 (row 5, column 4)"
    assert is_valid(grid, 4, 4, 5) is True, "5 is free in row 4, column 4 and the middle box, so it is the only digit allowed there"


def test_matches_reference_for_every_empty_square():
    grid = _grid()
    for r in range(9):
        for c in range(9):
            if grid[r][c] != 0:
                continue
            for n in range(1, 10):
                want = _reference(grid, r, c, n)
                got = is_valid(grid, r, c, n)
                assert got is want, f"is_valid(grid, {r}, {c}, {n}) should be {want}, got {got}"


def test_grid_is_not_changed():
    grid = _grid()
    for n in range(1, 10):
        is_valid(grid, 0, 2, n)
    assert grid == _grid(), "is_valid must only look at the grid, not change it"


def test_empty_grid_allows_everything():
    empty = [[0] * 9 for _ in range(9)]
    assert all(is_valid(empty, 4, 4, n) for n in range(1, 10)), "On an empty grid every digit from 1 to 9 is allowed"
```

## Hints
- Three checks, one after the other. Return `False` as soon as one finds `n`, and `return True` after all three.
- Row: `if n in grid[r]:`. Column: a `for i in range(9):` loop that compares `grid[i][c]`.
- Box: compute `top = r // 3 * 3` and `left = c // 3 * 3`, then loop `for i in range(top, top + 3)` and `for j in range(left, left + 3)`.
