---
title: Drawing a Chart
type: code
runtime: any
check: tests
xp: 20
---
A table says a lot, but a picture says it faster. **matplotlib** draws charts, and pandas data plugs right in.

```python
import matplotlib.pyplot as plt

names = ["Mira", "Bram", "Tess"]
levels = [5, 3, 8]

fig, ax = plt.subplots()       # a figure (the canvas) with one set of axes (the chart)
ax.bar(names, levels)          # a bar chart
ax.set_title("Hero levels")
ax.set_xlabel("Hero")
ax.set_ylabel("Level")
```

You do not call `plt.show()` in PyQuest: the guild inspector catches every figure you draw and displays it under the editor.

Other chart types use the same pattern: `ax.plot(x, y)` for a line, `ax.scatter(x, y)` for dots, `ax.hist(values)` for a histogram.

You can also plot straight from pandas, where `series.plot(kind="bar", ax=ax)` draws a Series using its index as labels. Either way, always give your chart a **title and axis labels**, so a stranger can read it.

## Task

The per-region sighting counts are ready in `counts`. Draw a **bar chart** of them:

- one bar per region,
- the title `"Sightings per Region"`,
- the x label `"Region"` and the y label `"Sightings"`.

Use `fig, ax = plt.subplots()` and the `ax.` methods.

```python starter
import pandas as pd
import matplotlib.pyplot as plt

sightings = pd.DataFrame({
    "region": ["North", "East", "North", "South", "East", "East"],
    "size": [12, 2, 6, 10, 7, 3],
})
counts = sightings.groupby("region")["size"].count()

fig, ax = plt.subplots()
# Draw the bars and set title and labels here
```

```python solution
import pandas as pd
import matplotlib.pyplot as plt

sightings = pd.DataFrame({
    "region": ["North", "East", "North", "South", "East", "East"],
    "size": [12, 2, 6, 10, 7, 3],
})
counts = sightings.groupby("region")["size"].count()

fig, ax = plt.subplots()
ax.bar(counts.index, counts.values)
ax.set_title("Sightings per Region")
ax.set_xlabel("Region")
ax.set_ylabel("Sightings")
```

```python tests


def _axes():
    # The harness has already captured and closed the figure, but the `fig` object is still here.
    axes = fig.axes
    assert len(axes) >= 1, "No chart found: keep fig, ax = plt.subplots() and draw with ax.bar(...)"
    return axes[0]


def test_bars():
    ax = _axes()
    assert len(ax.patches) == 3, f"expected 3 bars (one per region), found {len(ax.patches)}"


def test_bar_heights():
    ax = _axes()
    heights = sorted(p.get_height() for p in ax.patches)
    assert heights == [1, 2, 3], f"the bar heights should be 1, 2 and 3 (sightings per region), got {heights}"


def test_title():
    assert _axes().get_title() == "Sightings per Region", f"title should be 'Sightings per Region', got {_axes().get_title()!r}"


def test_labels():
    ax = _axes()
    assert ax.get_xlabel() == "Region", f"x label should be 'Region', got {ax.get_xlabel()!r}"
    assert ax.get_ylabel() == "Sightings", f"y label should be 'Sightings', got {ax.get_ylabel()!r}"
```

## Hints
- `ax.bar(counts.index, counts.values)` draws one bar per region: the index holds the region names, the values hold the counts.
- `ax.set_title(...)`, `ax.set_xlabel(...)` and `ax.set_ylabel(...)` do the text.
- Use exactly the texts from the task, because the check compares them.
