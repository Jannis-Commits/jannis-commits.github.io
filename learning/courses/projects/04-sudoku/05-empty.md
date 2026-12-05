---
title: Finding Empty Cells
type: code
runtime: any
check: tests
xp: 15
---
The solver needs to know **where to work next**. Our plan is simple: always fill the **first empty square**, reading the board like a book, row by row and left to right. When there is no empty square left, the puzzle is complete.

## Returning a position

A function can hand back a pair of numbers as a tuple, and the caller can unpack it into two names:

```python
def middle():
    return 4, 4

row, col = middle()
print(row, col)    # 4 4
```

A function can also hand back **nothing at all**, which Python calls `None`. That makes `None` a perfect answer for "no empty square found":

```python
pos = middle()
if pos is None:
    print("nothing to do")
else:
    row, col = pos
```

Use `is None` (not `== None`) to test for it.

## Task

Write **`find_empty(grid)`**. It returns `(row, col)` of the **first** empty square (value `0`) when searching row by row, left to right, or `None` if the grid has no empty squares.

Use nested loops: an outer one for rows and an inner one for columns. Once you find an empty square, `return` immediately.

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


def find_empty(grid):
    # TODO: return (row, col) of the first empty square, or None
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


def find_empty(grid):
    for r in range(9):
        for c in range(9):
            if grid[r][c] == 0:
                return r, c
    return None


def main():
    print_grid(parse_puzzle(EASY))


if __name__ == "__main__":
    main()
```

```python tests
def _grid():
    return parse_puzzle("530070000600195000098000060800060003400803001700020006060000280000419005000080079")


SOLVED = "534678912672195348198342567859761423426853791713924856961537284287419635345286179"


def test_earlier_code_still_works():
    assert is_valid(_grid(), 0, 2, 4) is True, "Keep is_valid"
    assert is_valid(_grid(), 0, 2, 5) is False, "Keep is_valid"


def test_first_empty_square():
    assert find_empty(_grid()) == (0, 2), f"The first empty square of the EASY puzzle is row 0, column 2, got {find_empty(_grid())!r}"


def test_returns_a_tuple():
    got = find_empty(_grid())
    assert isinstance(got, tuple) and len(got) == 2, "find_empty should return a tuple (row, col)"


def test_row_by_row_order():
    grid = parse_puzzle(SOLVED)
    grid[3][1] = 0
    grid[2][8] = 0
    assert find_empty(grid) == (2, 8), "Rows come first: (2, 8) is earlier than (3, 1)"
    grid[2][8] = 7
    assert find_empty(grid) == (3, 1), "After filling (2, 8) the next empty square is (3, 1)"


def test_empty_grid():
    assert find_empty([[0] * 9 for _ in range(9)]) == (0, 0), "On a totally empty grid the first empty square is (0, 0)"


def test_full_grid_returns_none():
    assert find_empty(parse_puzzle(SOLVED)) is None, "A completely filled grid has no empty square, so find_empty should return None"


def test_last_square():
    grid = parse_puzzle(SOLVED)
    grid[8][8] = 0
    assert find_empty(grid) == (8, 8), "If only the last square is empty, find_empty should return (8, 8)"


def test_grid_not_changed():
    grid = _grid()
    find_empty(grid)
    assert grid == _grid(), "find_empty must not change the grid"
```

## Hints
- Shape: `for r in range(9):` then `for c in range(9):` then `if grid[r][c] == 0:` then `return r, c`.
- The `return None` belongs **after** both loops (outside the `for`s), so it only happens when nothing was found.
- You could write `return None` or just `return`; being explicit is friendlier to your readers.
