---
title: Dot Products
type: code
runtime: any
check: tests
xp: 15
---
Multiply two arrays element by element, then add everything up: that combo is so common that it has its own name, the **dot product**.

```python
import numpy as np

prices = np.array([5, 12, 30])
counts = np.array([4, 2, 1])

print((prices * counts).sum())   # 74
print(np.dot(prices, counts))    # 74   (same thing in one step)
print(prices @ counts)           # 74   (the @ operator does it, too)
```

`4 * 5 + 2 * 12 + 1 * 30 = 74`: the total bill for the shopping list.

The `@` operator is **matrix multiplication**. With a 2-D array on the left and a 1-D array on the right, it does one dot product per row:

```python
bundles = np.array([[1, 0, 2],     # bundle A: 1 of item 0, 2 of item 2
                    [0, 3, 1]])    # bundle B
print(bundles @ prices)            # [65 66]  (the price of each bundle)
```

Remember: `*` is element-wise, `@` is matrix multiplication. The inner sizes must match: a `(2, 3)` array times a `(3,)` array works, and the result has shape `(2,)`.

## Task

Fill in:

- `total`: the total cost of `counts` at `prices`, using `@`
- `dot_total`: the same total, using `np.dot`
- `bundle_cost`: the price of each bundle in `bundles` (one number per bundle), using `@`

```python starter
import numpy as np

prices = np.array([5, 12, 30])
counts = np.array([4, 2, 1])
bundles = np.array([[1, 0, 2],
                    [0, 3, 1]])

total = None
dot_total = None
bundle_cost = None
```

```python solution
import numpy as np

prices = np.array([5, 12, 30])
counts = np.array([4, 2, 1])
bundles = np.array([[1, 0, 2],
                    [0, 3, 1]])

total = prices @ counts
dot_total = np.dot(prices, counts)
bundle_cost = bundles @ prices
```

```python tests
import numpy as np


def test_total():
    assert total == 74, "total should be 5*4 + 12*2 + 30*1 = 74"


def test_dot_total():
    assert dot_total == 74, "dot_total should also be 74. Use np.dot(prices, counts)"


def test_bundle_cost():
    got = np.asarray(bundle_cost)
    assert got.shape == (2,), f"bundle_cost should have shape (2,): one price per bundle, got {got.shape}"
    assert got.tolist() == [65, 66], f"bundle_cost should be [65, 66], got {got.tolist()}"
```

## Hints
- `prices @ counts` multiplies pairs and adds them all up, giving a single number.
- `np.dot(prices, counts)` does exactly the same.
- For the bundles, put the 2-D array on the left: `bundles @ prices`.
