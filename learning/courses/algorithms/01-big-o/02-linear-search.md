---
title: Linear Search
type: code
runtime: any
check: tests
xp: 15
---
**Linear search** is the simplest way to find something: look at every item, one after another, until you find it.

```python
def contains(items, target):
    for item in items:
        if item == target:
            return True
    return False
```

It works on any list, sorted or not. In the worst case (target last or missing) it looks at all `n` items, so it is `O(n)`.

Often you also want to know **where** the item is, which means its index. `enumerate()` gives you both index and item:

```python
for i, item in enumerate(["a", "b", "c"]):
    print(i, item)     # 0 a, 1 b, 2 c
```

By convention, searching functions return `-1` when the item is not found.

## Task

Write `linear_search(items, target)` that returns the **index of the first** occurrence of `target` in `items`, or `-1` if it is not there. Do not use `list.index()`; write the loop yourself.

```python starter
def linear_search(items, target):
    pass
```

```python solution
def linear_search(items, target):
    for i, item in enumerate(items):
        if item == target:
            return i
    return -1
```

```python tests
def test_found():
    assert linear_search([4, 8, 15, 16, 23, 42], 15) == 2, "15 is at index 2"


def test_first_and_last():
    assert linear_search(["a", "b", "c"], "a") == 0, "'a' is at index 0"
    assert linear_search(["a", "b", "c"], "c") == 2, "'c' is at index 2"


def test_missing():
    assert linear_search([1, 2, 3], 99) == -1, "a missing item should return -1"


def test_empty():
    assert linear_search([], 5) == -1, "searching an empty list should return -1"


def test_first_occurrence():
    assert linear_search([7, 1, 7, 7], 7) == 0, "return the index of the FIRST match"
```

## Hints
- `for i, item in enumerate(items):` gives you the index and the value together.
- Return `i` as soon as `item == target`, which stops the search early.
- Only after the loop ends without a match, `return -1`.
