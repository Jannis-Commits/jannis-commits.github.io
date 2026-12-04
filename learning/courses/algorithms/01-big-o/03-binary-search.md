---
title: Binary Search
type: code
runtime: any
check: tests
xp: 20
---
If the list is **sorted**, you can do far better than checking everything. **Binary search** looks at the middle item and throws away half the list each time.

Looking for `23` in `[4, 8, 15, 16, 23, 42, 57]`:

1. Middle is `16`. `23` is bigger, so it must be on the right. Discard the left half.
2. Remaining `[23, 42, 57]`: middle is `42`. `23` is smaller, so keep the left.
3. Remaining `[23]`: found it!

In code, we track the part of the list still in play with two indexes, `low` and `high`:

```python
low, high = 0, len(items) - 1
while low <= high:
    mid = (low + high) // 2
    if items[mid] == target:
        ...                  # found it at index mid
    elif items[mid] < target:
        low = mid + 1        # target is in the right half
    else:
        high = mid - 1       # target is in the left half
```

Each step halves the range, so a million items need only about 20 steps: `O(log n)`.

## Task

Write `binary_search(items, target)` for a **sorted** list. Return the index of `target`, or `-1` if it is missing.

```python starter
def binary_search(items, target):
    pass
```

```python solution
def binary_search(items, target):
    low, high = 0, len(items) - 1
    while low <= high:
        mid = (low + high) // 2
        if items[mid] == target:
            return mid
        elif items[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1
```

```python tests
def test_found_middle():
    assert binary_search([4, 8, 15, 16, 23, 42, 57], 16) == 3, "16 is at index 3"


def test_found_every_item():
    data = [2, 3, 5, 7, 11, 13, 17, 19]
    for i, value in enumerate(data):
        assert binary_search(data, value) == i, f"{value} should be found at index {i}"


def test_missing():
    data = [2, 3, 5, 7, 11]
    assert binary_search(data, 4) == -1, "4 is not in the list"
    assert binary_search(data, 0) == -1, "0 is smaller than everything"
    assert binary_search(data, 99) == -1, "99 is bigger than everything"


def test_empty_and_single():
    assert binary_search([], 1) == -1, "empty list returns -1"
    assert binary_search([5], 5) == 0, "single item list"


def test_is_fast():
    class Counter(list):
        reads = 0

        def __getitem__(self, i):
            Counter.reads += 1
            return list.__getitem__(self, i)

    big = Counter(range(0, 2000, 2))
    assert binary_search(big, 1998) == 999, "should find 1998 at index 999"
    assert Counter.reads <= 25, f"binary search should need about log2(1000) = 10 reads, yours used {Counter.reads}. Are you halving the range?"
```

## Hints
- Start with `low = 0` and `high = len(items) - 1`, and loop `while low <= high`.
- `mid = (low + high) // 2`. Compare `items[mid]` with the target.
- If the middle is too small, move `low` to `mid + 1`. If it is too big, move `high` to `mid - 1`. Moving by one more than `mid` is important, otherwise you may loop forever.
