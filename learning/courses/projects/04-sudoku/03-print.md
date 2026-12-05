---
title: Printing the Grid
type: code
runtime: any
check: tests
xp: 20
---
`print(grid)` shows a wall of brackets that nobody can read. A proper board needs empty squares drawn as dots and lines that show the nine boxes.

Here is the target for the `EASY` puzzle:

```text
5 3 . | . 7 . | . . .
6 . . | 1 9 5 | . . .
. 9 8 | . . . | . 6 .
------+-------+------
8 . . | . 6 . | . . 3
4 . . | 8 . 3 | . . 1
7 . . | . 2 . | . . 6
------+-------+------
. 6 . | . . . | 2 8 .
. . . | 4 1 9 | . . 5
. . . | . 8 . | . 7 9
```

## Building a line of text

`" ".join(...)` glues a list of strings together with spaces in between. Join the three groups with `" | "` and you get a whole row:

```python
left = " ".join(["5", "3", "."])
middle = " ".join([".", "7", "."])
print(left + " | " + middle)       # 5 3 . | . 7 .
print(" | ".join([left, middle]))  # the same
```

Remember that `join` only accepts **strings**, so numbers need `str(n)` first. A group of three cells is a slice of the row: `grid[r][0:3]`, `grid[r][3:6]` and `grid[r][6:9]`.

## Task

Write **`print_grid(grid)`**. It **prints** the grid in exactly the format above: cells separated by one space, `" | "` between the groups, empty squares (`0`) as `.`, and the line `------+-------+------` before rows 3 and 6.

The starter's `main()` already prints the `EASY` puzzle with your function. The tests look at what your program prints (`OUTPUT`) and also call `print_grid` directly.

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
    # TODO: print 9 rows with " | " between boxes and a separator line after rows 3 and 6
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

def main():
    print_grid(parse_puzzle(EASY))


if __name__ == "__main__":
    main()
```

```python tests
import contextlib, io

EASY_PRINTED = """5 3 . | . 7 . | . . .
6 . . | 1 9 5 | . . .
. 9 8 | . . . | . 6 .
------+-------+------
8 . . | . 6 . | . . 3
4 . . | 8 . 3 | . . 1
7 . . | . 2 . | . . 6
------+-------+------
. 6 . | . . . | 2 8 .
. . . | 4 1 9 | . . 5
. . . | . 8 . | . 7 9"""


def _printed(grid):
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        print_grid(grid)
    return buf.getvalue()


def test_parse_still_works():
    assert parse_puzzle(EASY)[0] == [5, 3, 0, 0, 7, 0, 0, 0, 0], "Keep your parse_puzzle from the last milestone"


def test_program_output():
    got = OUTPUT.strip("\n")
    assert got == EASY_PRINTED, "Running the program should print the EASY puzzle like this:\n" + EASY_PRINTED + "\n\nbut it printed:\n" + got


def test_print_grid_directly():
    got = _printed(parse_puzzle(EASY)).strip("\n")
    assert got == EASY_PRINTED, "print_grid(parse_puzzle(EASY)) should print the board shown in the lesson text. You printed:\n" + got


def test_empty_squares_are_dots():
    got = _printed([[0] * 9 for _ in range(9)])
    first = got.splitlines()[0]
    assert first == ". . . | . . . | . . .", f"An empty row should print as '. . . | . . . | . . .', got {first!r}"


def test_line_count_and_separators():
    lines = _printed([[1] * 9 for _ in range(9)]).strip("\n").splitlines()
    assert len(lines) == 11, f"The board should be 11 lines (9 rows and 2 separators), got {len(lines)}"
    assert lines[3] == "------+-------+------" and lines[7] == "------+-------+------", "The separators belong after row 3 and after row 6"
    assert lines[0] == "1 1 1 | 1 1 1 | 1 1 1", f"A row of ones should print as '1 1 1 | 1 1 1 | 1 1 1', got {lines[0]!r}"


def test_no_trailing_spaces_or_extra_output():
    out = _printed(parse_puzzle(EASY))
    assert out.count("\n") == 11, "print_grid should print exactly 11 lines, each ended by a newline"
    assert all(line == line.rstrip() for line in out.splitlines()), "No line should end with a space"
```

## Hints
- Loop `for r in range(9):`. Before printing row `r`, check `if r in (3, 6):` and print the separator line first.
- Convert a row's cells to text with a loop (or a list comprehension): `"." if n == 0 else str(n)`.
- Make each group with `" ".join(cells[0:3])` and so on, then print `" | ".join(groups)`. A `for start in (0, 3, 6):` loop does the three groups in one go.
