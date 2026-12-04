---
title: Grouping and Summaries
type: code
runtime: any
check: tests
xp: 15
---
"How many sightings per region?" "What is the average size per creature?" Questions like these are answered with **groupby**: split the rows into groups, then summarise each group.

```python
import pandas as pd

heroes = pd.DataFrame({
    "class": ["mage", "knight", "mage", "rogue", "knight"],
    "level": [5, 3, 8, 6, 7],
})

heroes.groupby("class")["level"].mean()
# class
# knight    5.0
# mage      6.5
# rogue     6.0
```

The recipe has three steps: `groupby(column)` chooses how to split, `["level"]` picks what to summarise, and `.mean()` (or `.sum()`, `.count()`, `.max()`...) says how.

The result is a Series whose **index** is the group names, so `result["mage"]` gives 6.5.

Without groupby, the same summaries work on a whole column: `heroes["level"].mean()`, `heroes["level"].max()`. And `heroes["class"].value_counts()` counts how often each value appears, a nice shortcut.

## Task

Using the provided `sightings` DataFrame, create:

- `avg_size`: the **average size per creature** (a Series indexed by creature).
- `per_region`: the **number of sightings per region** (a Series indexed by region), using `groupby` and `.count()` on the `size` column.
- `biggest`: the largest size in the whole table (a single number).

```python starter
import pandas as pd

sightings = pd.DataFrame({
    "creature": ["Dragon", "Goblin", "Troll", "Dragon", "Troll", "Goblin"],
    "region": ["North", "East", "North", "South", "East", "East"],
    "size": [12, 2, 6, 10, 7, 3],
})

avg_size = None
per_region = None
biggest = None
```

```python solution
import pandas as pd

sightings = pd.DataFrame({
    "creature": ["Dragon", "Goblin", "Troll", "Dragon", "Troll", "Goblin"],
    "region": ["North", "East", "North", "South", "East", "East"],
    "size": [12, 2, 6, 10, 7, 3],
})

avg_size = sightings.groupby("creature")["size"].mean()
per_region = sightings.groupby("region")["size"].count()
biggest = sightings["size"].max()
```

```python tests
import pandas as pd


def test_avg_size():
    assert isinstance(avg_size, pd.Series), "avg_size should be a Series: sightings.groupby(...)[...].mean()"
    assert avg_size["Dragon"] == 11, f"average Dragon size should be 11, got {avg_size['Dragon']}"
    assert avg_size["Goblin"] == 2.5, f"average Goblin size should be 2.5, got {avg_size['Goblin']}"
    assert avg_size["Troll"] == 6.5, f"average Troll size should be 6.5, got {avg_size['Troll']}"


def test_per_region():
    assert isinstance(per_region, pd.Series), "per_region should be a Series"
    assert per_region["East"] == 3 and per_region["North"] == 2 and per_region["South"] == 1, \
        f"counts per region should be East 3, North 2, South 1, got {per_region.to_dict()}"


def test_biggest():
    assert biggest == 12, f"the biggest size is 12, got {biggest}"
```

## Hints
- `sightings.groupby("creature")["size"].mean()` is the full chain for the first one.
- Counting is the same chain with `.count()`, grouped by `"region"`.
- `biggest` needs no groupby: `sightings["size"].max()`.
