---
title: Concatenate
type: code
runtime: any
check: tests
xp: 15
---
`np.concatenate` is the master key behind `vstack` and `hstack`. It glues arrays together along an **existing** axis that you choose:

```python
import numpy as np

top = np.array([[1, 2, 3],
                [4, 5, 6]])                # shape (2, 3)
bottom = np.array([[7, 8, 9]])             # shape (1, 3)

np.concatenate([top, bottom], axis=0)      # one below the other, shape (3, 3)
# [[1 2 3]
#  [4 5 6]
#  [7 8 9]]
```

With `axis=1` the arrays are placed side by side instead:

```python
side = np.array([[10, 11],
                 [12, 13]])                # shape (2, 2)

np.concatenate([top, side], axis=1)        # shape (2, 5)
# [[ 1  2  3 10 11]
#  [ 4  5  6 12 13]]
```

The rule: along the chosen axis the sizes may differ (they add up), but **every other dimension must match**. Gluing `top` (2 rows) beside an array with 3 rows would raise a `ValueError`.

`np.concatenate([a, b], axis=0)` is what `np.vstack([a, b])` does, and `axis=1` is `np.hstack` for 2-D arrays.

## Task

Using the arrays `top`, `bottom` and `side` above, build:

- `tall`: `top` with `bottom` below it, shape `(3, 3)`
- `wide`: `top` with `side` to its right, shape `(2, 5)`

Use `np.concatenate` with the right `axis`.

```python starter
import numpy as np

top = np.array([[1, 2, 3],
                [4, 5, 6]])
bottom = np.array([[7, 8, 9]])
side = np.array([[10, 11],
                 [12, 13]])

tall = None
wide = None
```

```python solution
import numpy as np

top = np.array([[1, 2, 3],
                [4, 5, 6]])
bottom = np.array([[7, 8, 9]])
side = np.array([[10, 11],
                 [12, 13]])

tall = np.concatenate([top, bottom], axis=0)
wide = np.concatenate([top, side], axis=1)
```

```python tests
import numpy as np


def test_tall():
    assert isinstance(tall, np.ndarray), "tall must be a NumPy array"
    assert tall.shape == (3, 3), f"tall should have shape (3, 3), got {tall.shape}"
    assert tall.tolist() == [[1, 2, 3], [4, 5, 6], [7, 8, 9]], "tall should stack bottom under top (axis=0)"


def test_wide():
    assert isinstance(wide, np.ndarray), "wide must be a NumPy array"
    assert wide.shape == (2, 5), f"wide should have shape (2, 5), got {wide.shape}"
    assert wide.tolist() == [[1, 2, 3, 10, 11], [4, 5, 6, 12, 13]], "wide should place side to the right of top (axis=1)"
```

## Hints
- `axis=0` joins **down** (more rows), `axis=1` joins **across** (more columns).
- Pass the arrays in a list, in the order you want them: `np.concatenate([top, bottom], axis=0)`.
- For `wide`, `top` goes first and `side` second, with `axis=1`.
