---
title: "Boss: The Potion Shop Ledger"
type: code
runtime: any
check: tests
xp: 50
boss: true
---
Old Mirabel runs the Potion Shop and her ledger is a mess of numbers. Help her out with array math. She tracks:

- `prices`: the price of each potion, shape `(3,)`: healing, mana, speed
- `qty`: how many of each potion she sold each day, shape `(days, 3)`: one **row** per day, one **column** per potion

```python
prices = np.array([5, 12, 30])
qty = np.array([[4, 2, 1],     # day 0
                [0, 3, 2],     # day 1
                ...])
```

Broadcasting makes this easy: `qty * prices` multiplies every row of `qty` by the price list (shapes `(days, 3)` and `(3,)`), giving the **revenue** of each potion each day.

## Task

Write these functions. None of them may use loops.

- `revenue_table(prices, qty)` returns the revenue of every potion on every day (same shape as `qty`).
- `daily_totals(prices, qty)` returns the total revenue of each **day** (one number per row).
- `potion_totals(prices, qty)` returns the total revenue of each **potion** (one number per column).
- `grand_total(prices, qty)` returns the revenue of the whole ledger as a single number.
- `with_tax(totals, rate)` returns `totals` plus tax: each value multiplied by `1 + rate`, rounded to **2 decimals**.

```python starter
import numpy as np


def revenue_table(prices, qty):
    pass


def daily_totals(prices, qty):
    pass


def potion_totals(prices, qty):
    pass


def grand_total(prices, qty):
    pass


def with_tax(totals, rate):
    pass
```

```python solution
import numpy as np


def revenue_table(prices, qty):
    return qty * prices


def daily_totals(prices, qty):
    return revenue_table(prices, qty).sum(axis=1)


def potion_totals(prices, qty):
    return revenue_table(prices, qty).sum(axis=0)


def grand_total(prices, qty):
    return revenue_table(prices, qty).sum()


def with_tax(totals, rate):
    return np.round(totals * (1 + rate), 2)
```

```python tests
import numpy as np

PRICES = np.array([5, 12, 30])
QTY = np.array([[4, 2, 1],
                [0, 3, 2],
                [5, 1, 0],
                [2, 2, 2]])


def test_revenue_table():
    got = np.asarray(revenue_table(PRICES, QTY))
    assert got.shape == (4, 3), f"revenue_table should have shape (4, 3), got {got.shape}"
    assert got.tolist() == [[20, 24, 30], [0, 36, 60], [25, 12, 0], [10, 24, 60]], "revenue_table should be qty * prices (each row times the price list)"


def test_daily_totals():
    got = np.asarray(daily_totals(PRICES, QTY))
    assert got.shape == (4,), f"daily_totals should have one value per day: shape (4,), got {got.shape}"
    assert got.tolist() == [74, 96, 37, 94], f"daily_totals should be [74, 96, 37, 94], got {got.tolist()}"


def test_potion_totals():
    got = np.asarray(potion_totals(PRICES, QTY))
    assert got.shape == (3,), f"potion_totals should have one value per potion: shape (3,), got {got.shape}"
    assert got.tolist() == [55, 96, 150], f"potion_totals should be [55, 96, 150], got {got.tolist()}"


def test_grand_total():
    assert grand_total(PRICES, QTY) == 301, "grand_total should be 301"


def test_with_tax():
    got = np.asarray(with_tax(np.array([74, 96]), 0.1))
    assert np.allclose(got, [81.4, 105.6]), f"with_tax([74, 96], 0.1) should be [81.4, 105.6], got {got.tolist()}"
    got2 = np.asarray(with_tax(np.array([10.0]), 0.333))
    assert np.allclose(got2, [13.33]), "with_tax must round to 2 decimals: 10 * 1.333 = 13.33"


def test_other_ledger():
    prices = np.array([1, 2, 3])
    qty = np.array([[1, 1, 1], [2, 0, 0]])
    assert np.asarray(daily_totals(prices, qty)).tolist() == [6, 2], "daily_totals should also work for other ledgers"
    assert np.asarray(potion_totals(prices, qty)).tolist() == [3, 2, 3], "potion_totals should also work for other ledgers"
```

## Hints
- `qty * prices` already works: a `(days, 3)` array and a `(3,)` array broadcast together, so each row is multiplied by the prices.
- One total per day means summing across each row: `axis=1`. One total per potion means summing down each column: `axis=0`.
- Reuse `revenue_table` inside the other functions, and for `with_tax` use `np.round(totals * (1 + rate), 2)`.
