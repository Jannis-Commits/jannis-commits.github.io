---
title: Returning Several Values
type: code
runtime: any
check: tests
xp: 15
---
Sometimes one answer is not enough. A scouting report might need the lowest **and** the highest number. In Python a function can return several values at once by separating them with commas:

```python
def min_max(numbers):
    return min(numbers), max(numbers)

result = min_max([4, 9, 2])
print(result)          # (2, 9)
```

What comes back is a **tuple**, the same kind of unchangeable group you met with lists. You can grab the parts in one go with **unpacking**, using one variable per value:

```python
low, high = min_max([4, 9, 2])
print(low)    # 2
print(high)   # 9
```

The number of variables on the left must match the number of values returned. Unpacking is the tidy way to receive several results, and you can also use it anywhere else, for example `a, b = b, a` swaps two variables.

## Task

Write a function `stats(scores)` that returns three values, in this order: the **lowest** score, the **highest** score and the **average** (sum divided by the count, using `/`).

Then, below the function, call it with the list `[4, 8, 6, 2]` and unpack the result into the variables `low`, `high` and `avg`.

```python starter
def stats(scores):
    pass


# Unpack stats([4, 8, 6, 2]) into low, high and avg
```

```python solution
def stats(scores):
    return min(scores), max(scores), sum(scores) / len(scores)


low, high, avg = stats([4, 8, 6, 2])
```

```python tests
def test_stats_basic():
    assert stats([3, 1, 2]) == (1, 3, 2.0), "stats([3, 1, 2]) should return (1, 3, 2.0)"


def test_stats_single_value():
    assert stats([10]) == (10, 10, 10.0), "stats([10]) should return (10, 10, 10.0)"


def test_stats_decimal_average():
    assert stats([1, 2]) == (1, 2, 1.5), "stats([1, 2]) should return (1, 2, 1.5)"


def test_unpacked_variables():
    assert (low, high, avg) == (2, 8, 5.0), "low, high, avg = stats([4, 8, 6, 2]) should give 2, 8 and 5.0"
```

## Hints
- `min()`, `max()`, `sum()` and `len()` from chapter 7 do all the work.
- Return the three values separated by commas: `return lowest, highest, average`.
- Outside the function write `low, high, avg = stats([4, 8, 6, 2])`.
