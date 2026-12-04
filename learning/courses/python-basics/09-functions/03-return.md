---
title: Return Values
type: code
runtime: any
check: tests
xp: 15
---
So far our functions **print** their results. But printing only shows something on the screen, and the rest of your program cannot use it. A function can instead **hand a value back** with `return`:

```python
def double(n):
    return n * 2

result = double(21)
print(result)         # 42
print(double(5) + 1)  # 11
```

The call `double(21)` is replaced by the value that was returned, so you can store it, print it or use it in a calculation.

Two important facts:

- `return` **ends the function immediately**. Any code after it in the same function is skipped.
- A function with **no** `return` hands back `None`, Python's "nothing". That is exactly what happens to `print()`: it shows text, but returns `None`.

```python
def is_even(n):
    return n % 2 == 0

print(is_even(4))   # True
```

A function that returns a `True`/`False` answer, like `is_even`, is called a **predicate** and is very handy together with `if`.

## Task

Write two functions:

1. `total_gold(coins, gems)` returns the total gold value, where each coin is worth `1` gold and each gem is worth `10` gold.
2. `is_rich(gold)` returns `True` if `gold` is `100` or more, otherwise `False`.

Use `return`, do not print.

```python starter
def total_gold(coins, gems):
    pass


def is_rich(gold):
    pass
```

```python solution
def total_gold(coins, gems):
    return coins + gems * 10


def is_rich(gold):
    return gold >= 100
```

```python tests
def test_total_gold_basic():
    assert total_gold(5, 2) == 25, "total_gold(5, 2) should return 25 (5 coins + 2 gems * 10)"


def test_total_gold_zero():
    assert total_gold(0, 0) == 0, "total_gold(0, 0) should return 0"


def test_total_gold_only_gems():
    assert total_gold(0, 7) == 70, "total_gold(0, 7) should return 70"


def test_is_rich_true():
    assert is_rich(100) is True, "is_rich(100) should return True (100 counts as rich)"
    assert is_rich(5000) is True, "is_rich(5000) should return True"


def test_is_rich_false():
    assert is_rich(99) is False, "is_rich(99) should return False"
    assert is_rich(0) is False, "is_rich(0) should return False"
```

## Hints
- Replace `pass` with a `return` followed by the calculation.
- `total_gold` is just `coins + gems * 10`. The multiplication happens first.
- `is_rich` can return the comparison directly: `return gold >= 100`. A comparison already is a `True` or `False`.
