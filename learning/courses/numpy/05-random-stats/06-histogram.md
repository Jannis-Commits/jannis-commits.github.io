---
title: Drawing a Histogram
type: code
runtime: any
check: tests
xp: 20
---
A pile of numbers is hard to read. A **histogram** turns it into a picture: the x-axis is cut into **bins**, and each bar shows how many values landed in that bin.

```python
import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(5)
rolls = rng.integers(1, 7, size=300)

fig, ax = plt.subplots()
ax.hist(rolls, bins=range(1, 8))     # edges 1, 2, ..., 7 -> six bins
ax.set_title("300 dice rolls")
ax.set_xlabel("face")
ax.set_ylabel("count")
```

`bins` can be a number (how many equal-width bins) or a list of **edges**. With edges `1, 2, ..., 7` the bins are `[1,2)`, `[2,3)`, ... and the last bin `[6,7]`, which suits whole numbers. The bars are the `ax.patches`, and the bar heights add up to the number of data points.

Add a title and axis labels. A chart without labels is a map without names.

## Task

Two dice are rolled 2000 times, and `totals` holds the sum of each pair (2 to 12). Draw a histogram of `totals`:

- one bin per possible total: use `bins=range(2, 14)` (11 bins).
- set a title with `ax.set_title(...)`.
- label the x-axis with `ax.set_xlabel(...)`.

The figure will appear below the editor when you run the code.

```python starter
import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(11)
totals = rng.integers(1, 7, size=2000) + rng.integers(1, 7, size=2000)

fig, ax = plt.subplots()
# draw the histogram here
```

```python solution
import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(11)
totals = rng.integers(1, 7, size=2000) + rng.integers(1, 7, size=2000)

fig, ax = plt.subplots()
ax.hist(totals, bins=range(2, 14))
ax.set_title("Two dice, 2000 rolls")
ax.set_xlabel("total")
ax.set_ylabel("count")
```

```python tests
import matplotlib.pyplot as plt


def _axes():
    fig_now = plt.gcf()
    assert len(fig_now.axes) >= 1, "make a figure with plt.subplots() and draw on it"
    return fig_now.axes[0]


def test_has_bars():
    ax = _axes()
    assert len(ax.patches) > 0, "no bars found: call ax.hist(totals, bins=...)"


def test_bin_count():
    ax = _axes()
    assert len(ax.patches) == 11, f"one bin per total from 2 to 12 means 11 bars, found {len(ax.patches)} (use bins=range(2, 14))"


def test_counts_add_up():
    ax = _axes()
    total = sum(p.get_height() for p in ax.patches)
    assert int(round(total)) == 2000, f"the bar heights should add up to the 2000 rolls, got {total}"


def test_labels():
    ax = _axes()
    assert ax.get_title().strip() != "", "give the chart a title with ax.set_title(...)"
    assert ax.get_xlabel().strip() != "", "label the x-axis with ax.set_xlabel(...)"
```

## Hints
- `ax.hist(totals, bins=range(2, 14))` draws the bars. The edges 2, 3, ..., 13 make 11 bins.
- `ax.set_title("...")` and `ax.set_xlabel("...")` take any text you like.
- Draw on the same `ax` you got from `plt.subplots()`.
