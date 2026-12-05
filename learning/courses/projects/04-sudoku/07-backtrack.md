---
title: Backtracking
type: code
runtime: any
check: tests
xp: 25
---
Time to put all the pieces together. You have `find_empty` (where to work), `is_valid` (what is allowed) and recursion (a function asking a smaller copy of itself). The solver is just these three, combined.

## The idea in plain words

To solve a board:

1. **Find the first empty square.** If there is none, the board is full: **solved!**
2. Try the digits **1 to 9** in that square, one at a time.
3. If a digit is **allowed** (`is_valid`), write it down, then **solve the rest of the board** (the recursive call).
4. If the rest can be solved, we are done. If not, **erase** the digit (put the `0` back) and try the next one. This undo step is the *back* in backtracking.
5. If no digit works, give up on this square and report **failure**, which tells the caller one level up to try *its* next digit.

In code, the loop at the heart of it is:

```python
for n in range(1, 10):
    if is_valid(grid, r, c, n):
        grid[r][c] = n          # try it
        if solve(grid):         # can the rest be solved?
            return True
        grid[r][c] = 0          # no: undo and try the next digit
return False                    # nothing fit
```

The grid is a list, and lists are **changed in place**. `solve` does not need to return the filled grid: the board you pass in is the board that gets filled. The return value only says whether it worked.

## Task

Write **`solve(grid)`**. It returns `True` and leaves the solution in `grid` if the puzzle can be solved. If it cannot, it returns `False` **and leaves the grid exactly as it found it** (every guess is undone).

Then update `main()` so that it solves the `EASY` puzzle and prints the finished board. If `solve` fails, print `No solution!` instead.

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
    # TODO: backtracking. Fill the grid in place, return True if solved, else False
    pass


def main():
    grid = parse_puzzle(EASY)
    # TODO: solve the grid, then print it (or print "No solution!")
    print_grid(grid)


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


def main():
    grid = parse_puzzle(EASY)
    if solve(grid):
        print_grid(grid)
    else:
        print("No solution!")


if __name__ == "__main__":
    main()
```

```python tests
EASY_SRC = "530070000600195000098000060800060003400803001700020006060000280000419005000080079"
EASY_SOLVED = "534678912672195348198342567859761423426853791713924856961537284287419635345286179"
# EASY with a wrong clue (a 1 in row 0, column 2): it looks fine, but it cannot be solved
WRONG_SRC = "531070000600195000098000060800060003400803001700020006060000280000419005000080079"
# row 0 holds 1-8, and a 9 sits in the last column of row 1: the first square has no candidates
BLOCKED_SRC = "12345678." + "........9" + "." * 63


def _flat(grid):
    return "".join(str(n) for row in grid for n in row)


def test_earlier_code_still_works():
    assert find_empty(parse_puzzle(EASY_SRC)) == (0, 2), "Keep find_empty"
    assert factorial(5) == 120, "Keep your recursion functions"


def test_solves_easy_puzzle():
    grid = parse_puzzle(EASY_SRC)
    result = solve(grid)
    assert result is True, "solve should return True for a solvable puzzle"
    assert _flat(grid) == EASY_SOLVED, "solve should fill the grid in place with the solution. Remember to write grid[r][c] = n"


def test_solution_is_valid():
    grid = parse_puzzle(EASY_SRC)
    solve(grid)
    full = set(range(1, 10))
    for i in range(9):
        assert set(grid[i]) == full, f"Row {i} should contain 1 to 9 exactly once, got {grid[i]}"
        assert {grid[r][i] for r in range(9)} == full, f"Column {i} should contain 1 to 9 exactly once"
    for br in (0, 3, 6):
        for bc in (0, 3, 6):
            box = {grid[r][c] for r in range(br, br + 3) for c in range(bc, bc + 3)}
            assert box == full, f"The box at row {br}, column {bc} should contain 1 to 9 exactly once"


def test_clues_are_kept():
    grid = parse_puzzle(EASY_SRC)
    solve(grid)
    start = parse_puzzle(EASY_SRC)
    for r in range(9):
        for c in range(9):
            if start[r][c] != 0:
                assert grid[r][c] == start[r][c], f"The given clue at row {r}, column {c} must not change"


def test_works_in_place_on_same_list():
    grid = parse_puzzle(EASY_SRC)
    same = grid
    solve(grid)
    assert grid is same and find_empty(grid) is None, "solve should modify the list it was given, not build a new one"


def test_already_solved_grid():
    grid = parse_puzzle(EASY_SOLVED)
    assert solve(grid) is True, "A complete, valid grid counts as solved: solve should return True"
    assert _flat(grid) == EASY_SOLVED, "A solved grid should stay as it is"


def test_one_missing_square():
    grid = parse_puzzle(EASY_SOLVED)
    grid[4][4] = 0
    assert solve(grid) is True, "A grid with one empty square should be solvable"
    assert grid[4][4] == 5, f"The missing digit at row 4, column 4 is 5, got {grid[4][4]}"


def test_unsolvable_immediately():
    grid = parse_puzzle(BLOCKED_SRC)
    assert solve(grid) is False, "The first square of this puzzle has no allowed digit, so solve should return False"
    assert _flat(grid) == BLOCKED_SRC.replace(".", "0"), "A failed solve must leave the grid unchanged"


def test_unsolvable_after_guessing_is_undone():
    grid = parse_puzzle(WRONG_SRC)
    assert solve(grid) is False, "This puzzle has no solution, so solve should return False"
    assert _flat(grid) == WRONG_SRC.replace(".", "0"), "After failing, every guess must be undone: put grid[r][c] = 0 back after a failed recursive call"


def test_main_prints_the_solution():
    lines = OUTPUT.strip("\n").splitlines()
    assert len(lines) == 11, f"main() should print the 11 lines of the solved board, but it printed {len(lines)} lines"
    assert lines[0] == "5 3 4 | 6 7 8 | 9 1 2", f"The first line of the solved board should be '5 3 4 | 6 7 8 | 9 1 2', got {lines[0]!r}"
    assert lines[-1] == "3 4 5 | 2 8 6 | 1 7 9", f"The last line of the solved board should be '3 4 5 | 2 8 6 | 1 7 9', got {lines[-1]!r}"
    assert "." not in OUTPUT, "The printed board should have no empty squares left"
```

## Hints
- Start with `pos = find_empty(grid)`. If it is `None`, `return True`. Otherwise unpack it: `r, c = pos`.
- Loop `for n in range(1, 10):` and guard with `if is_valid(grid, r, c, n):`. Inside, write `grid[r][c] = n` and call `solve(grid)`.
- If the recursive call returns `True`, pass it up: `return True`. If not, undo with `grid[r][c] = 0` and let the loop try the next digit. After the loop, `return False`.
- In `main()`, `solve(grid)` changes `grid` directly, so after `if solve(grid):` you can simply `print_grid(grid)`.
