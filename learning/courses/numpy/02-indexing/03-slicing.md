---
title: Slicing Arrays
type: code
runtime: any
check: tests
xp: 15
---
A **slice** picks a whole range at once: `arr[start:stop:step]`. Just like Python lists, `start` is included and `stop` is **excluded**. Any part may be left out.

```python
import numpy as np

a = np.arange(10, 100, 10)    # [10 20 30 40 50 60 70 80 90]

print(a[2:5])     # [30 40 50]       (indices 2, 3, 4)
print(a[:3])      # [10 20 30]       (from the start)
print(a[-2:])     # [80 90]          (to the end: the last two)
print(a[::2])     # [10 30 50 70 90] (every second element)
print(a[::-1])    # [90 80 70 60 50 40 30 20 10]  (backwards!)
```

Remember the template:

| Part | Default | Meaning |
|---|---|---|
| `start` | `0` | first index included |
| `stop` | the end | first index **not** included |
| `step` | `1` | jump size (negative = walk backwards) |

## Task

The array `a` is `[10 20 30 40 50 60 70 80 90]`. Use slices to fill in:

- `first_three`: the first three elements
- `last_two`: the last two elements
- `every_other`: every second element, starting at the first
- `backwards`: the whole array in reverse order

```python starter
import numpy as np

a = np.arange(10, 100, 10)

first_three = None
last_two = None
every_other = None
backwards = None
```

```python solution
import numpy as np

a = np.arange(10, 100, 10)

first_three = a[:3]
last_two = a[-2:]
every_other = a[::2]
backwards = a[::-1]
```

```python tests
import numpy as np


def _list(x):
    return np.asarray(x).tolist()


def test_first_three():
    assert _list(first_three) == [10, 20, 30], "first_three should be [10, 20, 30]. Try a[:3]"


def test_last_two():
    assert _list(last_two) == [80, 90], "last_two should be [80, 90]. Try a[-2:]"


def test_every_other():
    assert _list(every_other) == [10, 30, 50, 70, 90], "every_other should be [10, 30, 50, 70, 90]. Try a[::2]"


def test_backwards():
    assert _list(backwards) == [90, 80, 70, 60, 50, 40, 30, 20, 10], "backwards should be the array reversed. Try a[::-1]"
```

## Hints
- `a[:3]` means "from the start up to (not including) index 3".
- A negative start counts from the end: `a[-2:]`.
- The step goes last: `a[::2]`, and a step of `-1` reverses the order.
