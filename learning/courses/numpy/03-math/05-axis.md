---
title: Sums along an Axis
type: code
runtime: any
check: tests
xp: 15
---
`arr.sum()` adds up **everything**. Often you want sums per row or per column instead. That is what the `axis` argument is for:

```python
import numpy as np

sales = np.array([[3, 5, 2],
                  [4, 1, 6]])

print(sales.sum())          # 21        (everything)
print(sales.sum(axis=0))    # [7 6 8]   (collapse the rows: one total per COLUMN)
print(sales.sum(axis=1))    # [10 11]   (collapse the columns: one total per ROW)
```

Think of `axis=N` as "**collapse** dimension N". Axis `0` is the vertical direction (rows), so collapsing it leaves one value per column. Axis `1` is the horizontal direction (columns), so collapsing it leaves one value per row.

The same works for the other summary functions: `.mean(axis=…)`, `.max(axis=…)`, `.min(axis=…)`.

```python
print(sales.max(axis=1))    # [5 6]    (best day of each shop)
```

## Task

`sales` has one row per **shop** and one column per **day**. Fill in:

- `per_shop`: total sales of each shop (one number per row)
- `per_day`: total sales of each day (one number per column)
- `best_each_shop`: the best single-day sale of each shop
- `avg_per_day`: the average sale on each day (across the shops)

```python starter
import numpy as np

sales = np.array([[3, 5, 2],
                  [4, 1, 6],
                  [7, 0, 2]])

per_shop = None
per_day = None
best_each_shop = None
avg_per_day = None
```

```python solution
import numpy as np

sales = np.array([[3, 5, 2],
                  [4, 1, 6],
                  [7, 0, 2]])

per_shop = sales.sum(axis=1)
per_day = sales.sum(axis=0)
best_each_shop = sales.max(axis=1)
avg_per_day = sales.mean(axis=0)
```

```python tests
import numpy as np


def test_per_shop():
    assert np.asarray(per_shop).tolist() == [10, 11, 9], "per_shop should be [10, 11, 9] (one total per row: axis=1)"


def test_per_day():
    assert np.asarray(per_day).tolist() == [14, 6, 10], "per_day should be [14, 6, 10] (one total per column: axis=0)"


def test_best_each_shop():
    assert np.asarray(best_each_shop).tolist() == [5, 6, 7], "best_each_shop should be [5, 6, 7] (max of each row)"


def test_avg_per_day():
    assert np.allclose(avg_per_day, [14 / 3, 2, 10 / 3]), "avg_per_day should be the mean of each column: about [4.67, 2.0, 3.33]"
```

## Hints
- One total **per row** means collapsing the columns: `axis=1`.
- One total **per column** means collapsing the rows: `axis=0`.
- `.max(axis=1)` and `.mean(axis=0)` follow the same pattern as `.sum(axis=...)`.
