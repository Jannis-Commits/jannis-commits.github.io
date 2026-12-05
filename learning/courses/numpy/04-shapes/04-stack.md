---
title: Stacking Arrays
type: code
runtime: any
check: tests
xp: 15
---
Now the reverse of splitting: gluing arrays together. The simplest spells are `np.vstack` and `np.hstack`. They take a **list** of arrays:

```python
import numpy as np

a = np.array([1, 2, 3])
b = np.array([4, 5, 6])

np.vstack([a, b])      # stack vertically: a on top of b, shape (2, 3)
# [[1 2 3]
#  [4 5 6]]

np.hstack([a, b])      # side by side, shape (6,)
# [1 2 3 4 5 6]
```

`np.stack` is the general form. It creates a **new axis** and lets you choose where it goes:

```python
np.stack([a, b])           # same as vstack here: shape (2, 3)
np.stack([a, b], axis=1)   # a and b become COLUMNS: shape (3, 2)
# [[1 4]
#  [2 5]
#  [3 6]]
```

Mind the **double brackets**: you pass one list of arrays, as in `np.vstack([a, b])`, not two separate arguments.

All arrays must fit together. For `vstack` they need the same number of columns, and for `np.stack` they must all have exactly the same shape.

## Task

With `a` and `b` from above, build:

- `stacked_rows`: `a` on top of `b`, using `np.vstack`
- `joined`: `a` followed by `b` as one long 1-D array, using `np.hstack`
- `stacked_cols`: `a` and `b` as the two **columns** of a 2-D array, using `np.stack` with `axis=1`

```python starter
import numpy as np

a = np.array([1, 2, 3])
b = np.array([4, 5, 6])

stacked_rows = None
joined = None
stacked_cols = None
```

```python solution
import numpy as np

a = np.array([1, 2, 3])
b = np.array([4, 5, 6])

stacked_rows = np.vstack([a, b])
joined = np.hstack([a, b])
stacked_cols = np.stack([a, b], axis=1)
```

```python tests
import numpy as np


def test_stacked_rows():
    assert isinstance(stacked_rows, np.ndarray), "stacked_rows must be a NumPy array"
    assert stacked_rows.shape == (2, 3), f"stacked_rows should have shape (2, 3), got {stacked_rows.shape}"
    assert stacked_rows.tolist() == [[1, 2, 3], [4, 5, 6]], "stacked_rows should be [[1, 2, 3], [4, 5, 6]]"


def test_joined():
    assert isinstance(joined, np.ndarray), "joined must be a NumPy array"
    assert joined.shape == (6,), f"joined should be 1-D with 6 elements, got shape {joined.shape}"
    assert joined.tolist() == [1, 2, 3, 4, 5, 6], "joined should be [1, 2, 3, 4, 5, 6]"


def test_stacked_cols():
    assert isinstance(stacked_cols, np.ndarray), "stacked_cols must be a NumPy array"
    assert stacked_cols.shape == (3, 2), f"stacked_cols should have shape (3, 2), got {stacked_cols.shape}"
    assert stacked_cols.tolist() == [[1, 4], [2, 5], [3, 6]], "stacked_cols should be [[1, 4], [2, 5], [3, 6]]: a and b as columns"
```

## Hints
- Pass the arrays as one list: `np.vstack([a, b])`.
- `np.hstack([a, b])` on two 1-D arrays gives one longer 1-D array.
- `np.stack([a, b], axis=1)` puts the new axis last, so `a` and `b` become columns.
