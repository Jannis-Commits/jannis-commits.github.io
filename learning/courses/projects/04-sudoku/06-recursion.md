---
title: A Taste of Recursion
type: code
runtime: any
check: tests
xp: 25
---
Before we build the solver, a short detour. The solver will use a trick that feels strange at first: **a function that calls itself**. This is called **recursion**, and it is much friendlier than it sounds.

## A function that asks a smaller copy of itself

Here is a countdown:

```python
def count_down(n):
    if n == 0:
        print("Liftoff!")
    else:
        print(n)
        count_down(n - 1)

count_down(3)    # 3, 2, 1, Liftoff!
```

`count_down(3)` prints `3` and then says: "`count_down(2)`, you do the rest." That one prints `2` and hands over to `count_down(1)`, and so on. Every recursive function needs two parts:

- a **base case**: the simplest question, which it answers directly (`n == 0`: print "Liftoff!"). Without it the function would call itself forever and Python would stop it with a `RecursionError`.
- a **recursive case**: it solves a **smaller** version of the same problem (`n - 1`) and uses that answer.

## Answers come back up

Recursion gets exciting when the function **returns** a value. Think of adding the numbers from 1 to `n`:

```python
def sum_to(n):
    if n == 0:
        return 0                  # base case
    return n + sum_to(n - 1)      # recursive case

print(sum_to(3))    # 6
```

Python keeps a stack of unfinished calls, like a pile of notes. `sum_to(3)` waits for `sum_to(2)`, which waits for `sum_to(1)`, which waits for `sum_to(0)`. That one answers `0`, and then the pile unwinds: `1 + 0`, then `2 + 1`, then `3 + 3`.

## Passing "no" upwards

A recursive call can also answer **True or False**. A function can say "I am True if my first check passes **and** the smaller problem is True too". If the deeper call says `False`, the news travels all the way back up. The solver will do exactly this: *"I tried this digit. Did the rest of the board work out? If not, I take it back."*

## Task

Write three recursive functions. Use recursion, not loops: the tests watch whether your functions call themselves.

- **`countdown(n)`** returns the list `[n, n-1, ..., 1]`. For `n` of `0` or less it returns `[]`.
- **`factorial(n)`** returns `n * (n-1) * ... * 1`, so `factorial(5)` is `120`, and `factorial(0)` is `1`.
- **`is_palindrome(text)`** returns `True` if the text reads the same forwards and backwards (`"racecar"`), else `False`. An empty string and one letter are palindromes. Compare the first and last character, then ask `is_palindrome` about the text **between** them (`text[1:-1]`).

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
    # TODO: return [n, n-1, ..., 1] using recursion
    pass


def factorial(n):
    # TODO: n * (n-1) * ... * 1, using recursion. factorial(0) is 1
    pass


def is_palindrome(text):
    # TODO: True if text reads the same forwards and backwards, using recursion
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


def main():
    print_grid(parse_puzzle(EASY))


if __name__ == "__main__":
    main()
```

```python tests
def _spy(name, *args):
    """Call the learner's function and count how often it calls itself by name."""
    fn = globals()[name]
    shared = fn.__globals__
    original = shared[name]
    calls = [0]

    def watcher(*a, **k):
        calls[0] += 1
        return original(*a, **k)

    shared[name] = watcher
    try:
        result = original(*args)
    finally:
        shared[name] = original
    return result, calls[0]


def test_earlier_code_still_works():
    assert find_empty(parse_puzzle("." * 81)) == (0, 0), "Keep find_empty"
    assert is_valid(parse_puzzle("." * 81), 0, 0, 5) is True, "Keep is_valid"


def test_countdown():
    assert countdown(5) == [5, 4, 3, 2, 1], "countdown(5) should return [5, 4, 3, 2, 1]"
    assert countdown(1) == [1], "countdown(1) should return [1]"


def test_countdown_base_case():
    assert countdown(0) == [], "countdown(0) should return an empty list"
    assert countdown(-3) == [], "countdown(-3) should return an empty list too"


def test_factorial():
    assert factorial(5) == 120, "factorial(5) should be 120"
    assert factorial(3) == 6, "factorial(3) should be 6"
    assert factorial(10) == 3628800, "factorial(10) should be 3628800"


def test_factorial_base_case():
    assert factorial(0) == 1, "factorial(0) should be 1"
    assert factorial(1) == 1, "factorial(1) should be 1"


def test_is_palindrome_true():
    for word in ("racecar", "abba", "a", "", "level", "1221"):
        assert is_palindrome(word) is True, f"is_palindrome({word!r}) should be True"


def test_is_palindrome_false():
    for word in ("abc", "ab", "racecars", "abca", "hello"):
        assert is_palindrome(word) is False, f"is_palindrome({word!r}) should be False"


def test_functions_really_use_recursion():
    _, calls = _spy("countdown", 5)
    assert calls >= 3, "countdown should call itself with a smaller number (countdown(n - 1))"
    _, calls = _spy("factorial", 5)
    assert calls >= 3, "factorial should call itself with a smaller number (factorial(n - 1))"
    _, calls = _spy("is_palindrome", "racecar")
    assert calls >= 2, "is_palindrome should call itself with the text between the first and last character"
```

## Hints
- `countdown`: base case `if n <= 0: return []`. Recursive case: `return [n] + countdown(n - 1)`. Adding lists glues them together.
- `factorial`: base case `if n <= 1: return 1`. Recursive case: `return n * factorial(n - 1)`.
- `is_palindrome`: if `len(text) <= 1`, return `True`. If `text[0] != text[-1]`, return `False`. Otherwise return `is_palindrome(text[1:-1])`.
- If you see `RecursionError`, your base case is missing or the recursive call does not get smaller.
