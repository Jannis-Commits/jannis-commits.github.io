---
title: Transposing
type: code
runtime: any
check: tests
xp: 15
---
To **transpose** a table means to swap its rows and columns: row 0 becomes column 0, row 1 becomes column 1, and so on. In NumPy it is just the attribute `.T`:

```python
import numpy as np

players = np.array([[10, 20, 30],
                    [40, 50, 60]])      # shape (2, 3)

print(players.T)
# [[10 40]
#  [20 50]
#  [30 60]]                             # shape (3, 2)
```

The element at `[r, c]` moves to `[c, r]`, so the shape `(2, 3)` becomes `(3, 2)`. Transposing twice brings you back where you started: `players.T.T` is `players`.

Like slicing, `.T` gives a **view**, not a copy, and costs nothing.

One catch: a **1-D** array has no second direction to swap, so `.T` changes nothing there. To make a 1-D array into a column, use `reshape(-1, 1)`.

## Task

Using `players`, fill in:

- `swapped`: the transposed array
- `swapped_shape`: the shape of `swapped`, as a tuple
- `back`: the transpose of `swapped` (which should equal `players`)

```python starter
import numpy as np

players = np.array([[10, 20, 30],
                    [40, 50, 60]])

swapped = None
swapped_shape = None
back = None
```

```python solution
import numpy as np

players = np.array([[10, 20, 30],
                    [40, 50, 60]])

swapped = players.T
swapped_shape = swapped.shape
back = swapped.T
```

```python tests
import numpy as np


def test_swapped():
    assert isinstance(swapped, np.ndarray), "swapped must be a NumPy array"
    assert swapped.tolist() == [[10, 40], [20, 50], [30, 60]], "swapped should be players.T: [[10, 40], [20, 50], [30, 60]]"


def test_swapped_shape():
    assert tuple(swapped_shape) == (3, 2), f"swapped_shape should be (3, 2), got {swapped_shape}"


def test_back():
    assert isinstance(back, np.ndarray), "back must be a NumPy array"
    assert back.tolist() == [[10, 20, 30], [40, 50, 60]], "back (the transpose of swapped) should equal players"
```

## Hints
- `.T` is an attribute, not a method: no parentheses.
- `swapped.shape` gives a tuple like `(3, 2)`.
- Transposing `swapped` swaps everything back: `swapped.T`.
