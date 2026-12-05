---
title: Finish the Project
type: code
runtime: any
check: tests
xp: 80
boss: true
---
Your solver can already crack the `EASY` puzzle. A real solver has to cope with the whole kingdom: harder puzzles, puzzles that **cannot** be solved, and puzzles where the clues themselves are broken. This last step wraps everything into a finished program.

## Two kinds of trouble

**Impossible puzzles.** Some puzzles have no solution. `solve` handles that and returns `False`, but your program should then say so in a friendly way and not print a half-filled board.

**Broken clues.** `solve` only checks the digits **it places**. If the clues themselves already break the rules, for example two 5s in the same row, `solve` will not notice and may "solve" the puzzle into an invalid board. So we first run a safety check on the clues:

```python
def has_conflict(grid):
    ...
```

The trick: for every filled square, **lift the digit out** (set it to `0`), ask `is_valid` whether the same digit is allowed there, and put it back. If it is not allowed, another square already uses that digit in its row, column or box.

## Task

The starter has the extra puzzles `HARD` and `BROKEN` and a list `PUZZLES` of three `(name, puzzle)` pairs. Write:

- **`has_conflict(grid)`** returns `True` if any clue conflicts with another one in its row, column or box, otherwise `False`. It must leave the grid unchanged.
- **`solve_puzzle(puzzle)`** takes the 81-character **string**. It parses it, returns `None` if the clues conflict, and otherwise solves it. It returns the solved grid, or `None` if there is no solution. A malformed string should still raise the `ValueError` from `parse_puzzle`.
- **`main()`** goes through `PUZZLES`. For each one it prints the line `=== Name ===`, then either the solved board with `print_grid`, or `No solution!`, and then an empty line.

The finished program should print something like this for the first and last puzzle:

```text
=== Easy ===
5 3 4 | 6 7 8 | 9 1 2
...
=== Impossible ===
No solution!
```

```python starter
EASY = "530070000600195000098000060800060003400803001700020006060000280000419005000080079"
HARD = "000000907000420180000705026100904000050000040000507009920108000034059000507000000"
# the first square has no allowed digit: row 0 uses 1-8 and column 8 holds a 9
BROKEN = "12345678." + "........9" + "." * 63

PUZZLES = [
    ("Easy", EASY),
    ("Harder", HARD),
    ("Impossible", BROKEN),
]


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


def countdown(n):
    if n <= 0:
        return []
    return [n] + countdown(n - 1)


def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)


def is_palindrome(text):
    if len(text) <= 1:
        return True
    if text[0] != text[-1]:
        return False
    return is_palindrome(text[1:-1])


def solve(grid):
    pos = find_empty(grid)
    if pos is None:
        return True
    r, c = pos
    for n in range(1, 10):
        if is_valid(grid, r, c, n):
            grid[r][c] = n
            if solve(grid):
                return True
            grid[r][c] = 0
    return False


def has_conflict(grid):
    # TODO: True if some clue breaks the rules (a digit repeated in a row, column or box)
    pass


def solve_puzzle(puzzle):
    # TODO: parse the string, return the solved grid, or None if it cannot be solved
    pass


def main():
    # TODO: for every (name, puzzle) in PUZZLES print "=== name ===", then the solved
    # board (or "No solution!"), then an empty line
    pass


if __name__ == "__main__":
    main()
```

```python solution
EASY = "530070000600195000098000060800060003400803001700020006060000280000419005000080079"
HARD = "000000907000420180000705026100904000050000040000507009920108000034059000507000000"
# the first square has no allowed digit: row 0 uses 1-8 and column 8 holds a 9
BROKEN = "12345678." + "........9" + "." * 63

PUZZLES = [
    ("Easy", EASY),
    ("Harder", HARD),
    ("Impossible", BROKEN),
]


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


def countdown(n):
    if n <= 0:
        return []
    return [n] + countdown(n - 1)


def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)


def is_palindrome(text):
    if len(text) <= 1:
        return True
    if text[0] != text[-1]:
        return False
    return is_palindrome(text[1:-1])


def solve(grid):
    pos = find_empty(grid)
    if pos is None:
        return True
    r, c = pos
    for n in range(1, 10):
        if is_valid(grid, r, c, n):
            grid[r][c] = n
            if solve(grid):
                return True
            grid[r][c] = 0
    return False


def has_conflict(grid):
    for r in range(9):
        for c in range(9):
            n = grid[r][c]
            if n != 0:
                grid[r][c] = 0
                allowed = is_valid(grid, r, c, n)
                grid[r][c] = n
                if not allowed:
                    return True
    return False


def solve_puzzle(puzzle):
    grid = parse_puzzle(puzzle)
    if has_conflict(grid):
        return None
    if solve(grid):
        return grid
    return None


def main():
    for name, puzzle in PUZZLES:
        print("===", name, "===")
        solved = solve_puzzle(puzzle)
        if solved is None:
            print("No solution!")
        else:
            print_grid(solved)
        print()


if __name__ == "__main__":
    main()
```

```python tests
EASY_SRC = "530070000600195000098000060800060003400803001700020006060000280000419005000080079"
EASY_SOLVED = "534678912672195348198342567859761423426853791713924856961537284287419635345286179"
HARD_SRC = "000000907000420180000705026100904000050000040000507009920108000034059000507000000"
HARD_SOLVED = "462831957795426183381795426173984265659312748248567319926178534834259671517643892"
BLOCKED_SRC = "12345678." + "........9" + "." * 63


def _flat(grid):
    return "".join(str(n) for row in grid for n in row)


def _lines_of(flat):
    rows = [flat[i * 9:(i + 1) * 9] for i in range(9)]
    out = []
    for i, row in enumerate(rows):
        if i in (3, 6):
            out.append("------+-------+------")
        groups = [" ".join(row[s:s + 3]) for s in (0, 3, 6)]
        out.append(" | ".join(groups))
    return out


def test_earlier_code_still_works():
    grid = parse_puzzle(EASY_SRC)
    assert solve(grid) is True and _flat(grid) == EASY_SOLVED, "Keep solve (and parse_puzzle, is_valid, find_empty)"
    assert countdown(3) == [3, 2, 1], "Keep your recursion functions"


def test_has_conflict_on_clean_puzzles():
    assert has_conflict(parse_puzzle(EASY_SRC)) is False, "The EASY puzzle has no conflicting clues"
    assert has_conflict(parse_puzzle(HARD_SRC)) is False, "The HARD puzzle has no conflicting clues"
    assert has_conflict(parse_puzzle("0" * 81)) is False, "An empty grid has no conflicts"
    assert has_conflict(parse_puzzle(EASY_SOLVED)) is False, "A correctly solved grid has no conflicts"


def test_has_conflict_row_column_and_box():
    row = "55" + "0" * 79
    column = "5" + "0" * 8 + "5" + "0" * 71
    box = "5" + "0" * 9 + "5" + "0" * 70
    assert has_conflict(parse_puzzle(row)) is True, "Two 5s in one row are a conflict"
    assert has_conflict(parse_puzzle(column)) is True, "Two 5s in one column are a conflict"
    assert has_conflict(parse_puzzle(box)) is True, "Two 5s in one box (row 0, column 0 and row 1, column 1) are a conflict"


def test_has_conflict_does_not_change_the_grid():
    grid = parse_puzzle("55" + "0" * 79)
    before = [row[:] for row in grid]
    has_conflict(grid)
    assert grid == before, "has_conflict must put every digit back after testing it"
    clean = parse_puzzle(EASY_SRC)
    has_conflict(clean)
    assert clean == parse_puzzle(EASY_SRC), "has_conflict must not change a clean grid either"


def test_solve_puzzle_easy():
    got = solve_puzzle(EASY_SRC)
    assert got is not None, "solve_puzzle(EASY) should return the solved grid, not None"
    assert isinstance(got, list) and len(got) == 9, "solve_puzzle should return a 9x9 list of lists"
    assert _flat(got) == EASY_SOLVED, "solve_puzzle(EASY) returned a wrong solution"


def test_solve_puzzle_harder():
    got = solve_puzzle(HARD_SRC)
    assert got is not None, "solve_puzzle(HARD) should return the solved grid, not None"
    assert _flat(got) == HARD_SOLVED, "solve_puzzle(HARD) returned a wrong solution"


def test_solve_puzzle_unsolvable():
    assert solve_puzzle(BLOCKED_SRC) is None, "A puzzle without a solution should give None"


def test_solve_puzzle_conflicting_clues():
    # a finished board whose first two squares were both changed to 5: nothing is left to solve, but the clues break the rules
    broken = "55" + EASY_SOLVED[2:]
    assert solve_puzzle(broken) is None, "Clues that break the rules (two 5s in the first row) should give None. Check has_conflict before solving"
    column = "5" + EASY_SOLVED[1:9] + "5" + EASY_SOLVED[10:]
    assert solve_puzzle(column) is None, "Two 5s in the first column should give None too"


def test_solve_puzzle_bad_string():
    for bad in ("123", ""):
        try:
            solve_puzzle(bad)
        except ValueError:
            continue
        assert False, f"solve_puzzle({bad!r}) should raise a ValueError because it is not an 81-character puzzle"


def test_puzzles_list_is_used():
    assert [name for name, _ in PUZZLES] == ["Easy", "Harder", "Impossible"], "Keep the PUZZLES list from the starter"


def test_main_output_headers():
    lines = OUTPUT.splitlines()
    for name in ("Easy", "Harder", "Impossible"):
        assert f"=== {name} ===" in lines, f"main() should print the line '=== {name} ==='"
    assert lines.index("=== Easy ===") < lines.index("=== Harder ===") < lines.index("=== Impossible ==="), "The puzzles should be printed in the order of PUZZLES"


def test_main_output_boards():
    lines = OUTPUT.splitlines()
    i = lines.index("=== Easy ===")
    assert lines[i + 1:i + 12] == _lines_of(EASY_SOLVED), "After '=== Easy ===' the solved EASY board should be printed with print_grid"
    j = lines.index("=== Harder ===")
    assert lines[j + 1:j + 12] == _lines_of(HARD_SOLVED), "After '=== Harder ===' the solved HARD board should be printed with print_grid"


def test_main_output_impossible():
    lines = OUTPUT.splitlines()
    k = lines.index("=== Impossible ===")
    assert lines[k + 1] == "No solution!", f"After '=== Impossible ===' the program should print 'No solution!', got {lines[k + 1]!r}"
    assert OUTPUT.count("No solution!") == 1, "Only the impossible puzzle should say 'No solution!'"


def test_main_prints_blank_line_after_each_puzzle():
    lines = OUTPUT.splitlines()
    j = lines.index("=== Harder ===")
    assert lines[j - 1] == "", "Print an empty line (print()) after every puzzle, so the boards are separated"
```

## Hints
- `has_conflict`: loop over all squares. For a non-zero `n`, set `grid[r][c] = 0`, ask `is_valid(grid, r, c, n)`, then restore `grid[r][c] = n` **before** you decide what to return.
- `solve_puzzle`: `grid = parse_puzzle(puzzle)`, `if has_conflict(grid): return None`, then `if solve(grid): return grid`, and finally `return None`.
- `main`: `for name, puzzle in PUZZLES:` gives you both parts. Print the header with `print("===", name, "===")`, call `solve_puzzle(puzzle)`, and check the result with `is None`.
- Stuck on `main`? Run it on just the first puzzle, look at the output, then add the others.
