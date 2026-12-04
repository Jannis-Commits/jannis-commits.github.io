---
title: "Boss: Dragon Sightings Report"
type: code
runtime: any
check: tests
xp: 40
boss: true
---
The Royal Cartographers have collected a season of dragon sightings from around the kingdom. Your job is to turn this raw table into a clear report: a DataFrame, a filter, a grouped summary and a chart.

Here is the data (provided in the starter):

```python
sightings = pd.DataFrame({
    "region": ["North", "East", "North", "South", "East", "North", "South", "East"],
    "dragons": [2, 1, 4, 3, 0, 5, 1, 2],
    "month": ["Jan", "Jan", "Feb", "Feb", "Mar", "Mar", "Apr", "Apr"],
})
```

## Task

Finish the code so that these variables exist:

1. `active`: only the rows where `dragons` is **at least 1**.
2. `totals`: the **total** number of dragons per region (a Series indexed by region, summing `dragons`).
3. `busiest`: the **name of the region** with the most dragons (a string). Tip: `totals.idxmax()` returns the index label of the largest value.
4. A **bar chart** of `totals` with the title `"Dragons per Region"`, the x label `"Region"` and the y label `"Dragons"`.

```python starter
import pandas as pd
import matplotlib.pyplot as plt

sightings = pd.DataFrame({
    "region": ["North", "East", "North", "South", "East", "North", "South", "East"],
    "dragons": [2, 1, 4, 3, 0, 5, 1, 2],
    "month": ["Jan", "Jan", "Feb", "Feb", "Mar", "Mar", "Apr", "Apr"],
})

active = None
totals = None
busiest = None

fig, ax = plt.subplots()
# Draw the chart here
```

```python solution
import pandas as pd
import matplotlib.pyplot as plt

sightings = pd.DataFrame({
    "region": ["North", "East", "North", "South", "East", "North", "South", "East"],
    "dragons": [2, 1, 4, 3, 0, 5, 1, 2],
    "month": ["Jan", "Jan", "Feb", "Feb", "Mar", "Mar", "Apr", "Apr"],
})

active = sightings[sightings["dragons"] >= 1]
totals = sightings.groupby("region")["dragons"].sum()
busiest = totals.idxmax()

fig, ax = plt.subplots()
ax.bar(totals.index, totals.values)
ax.set_title("Dragons per Region")
ax.set_xlabel("Region")
ax.set_ylabel("Dragons")
```

```python tests
import pandas as pd


def test_active():
    assert isinstance(active, pd.DataFrame), "active should be a DataFrame (filtered rows)"
    assert len(active) == 7, f"7 rows have at least 1 dragon, got {len(active)}"
    assert (active["dragons"] >= 1).all(), "active must not contain rows with 0 dragons"


def test_totals():
    assert isinstance(totals, pd.Series), "totals should be a Series from groupby(...).sum()"
    assert totals["North"] == 11 and totals["East"] == 3 and totals["South"] == 4, \
        f"totals should be North 11, East 3, South 4, got {totals.to_dict()}"


def test_busiest():
    assert busiest == "North", f"the busiest region is North, got {busiest!r}"


def test_chart():
    # The harness has already captured and closed the figure, but the `fig` object is still here.
    axes = fig.axes
    assert len(axes) >= 1, "No chart found: keep fig, ax = plt.subplots() and draw with ax.bar(...)"
    ax = axes[0]
    assert len(ax.patches) == 3, f"expected 3 bars, found {len(ax.patches)}"
    assert sorted(p.get_height() for p in ax.patches) == [3, 4, 11], "bar heights should be the totals 3, 4 and 11"
    assert ax.get_title() == "Dragons per Region", f"title should be 'Dragons per Region', got {ax.get_title()!r}"
    assert ax.get_xlabel() == "Region" and ax.get_ylabel() == "Dragons", "labels should be 'Region' (x) and 'Dragons' (y)"
```

## Hints
- Filtering: `sightings[sightings["dragons"] >= 1]`.
- Totals: `sightings.groupby("region")["dragons"].sum()`.
- `totals.idxmax()` gives the region name with the biggest total.
- The chart works like the last lesson: `ax.bar(totals.index, totals.values)` plus title and two labels.
