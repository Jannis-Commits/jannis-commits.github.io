---
title: Selecting and Filtering
type: code
runtime: any
check: tests
xp: 15
---
Once you have a DataFrame, you want to pick out parts of it.

```python
import pandas as pd

heroes = pd.DataFrame({
    "name": ["Mira", "Bram", "Tess", "Orin"],
    "class": ["mage", "knight", "mage", "rogue"],
    "level": [5, 3, 8, 6],
})

heroes["name"]                    # one column (a Series)
heroes[["name", "level"]]         # several columns (a DataFrame): note the double brackets
heroes[heroes["level"] > 4]       # rows where the condition is True
heroes[(heroes["class"] == "mage") & (heroes["level"] > 6)]   # combine with & (and) or | (or)
```

A condition like `heroes["level"] > 4` produces a column of `True`/`False`. Using it inside `[...]` keeps only the `True` rows. This is exactly the NumPy filtering trick, now with labels.

**Careful:** combine conditions with `&` and `|` (not `and`/`or`), and wrap each condition in parentheses.

`heroes.sort_values("level", ascending=False)` sorts the rows, and `heroes.iloc[0]` gives the first row by position.

## Task

The `sightings` DataFrame is provided. Create:

- `sizes`: the `size` column only.
- `big`: the rows where `size` is greater than 5.
- `north_big`: the rows where `region` is `"North"` **and** `size` is greater than 5.

```python starter
import pandas as pd

sightings = pd.DataFrame({
    "creature": ["Dragon", "Goblin", "Troll", "Dragon", "Troll"],
    "region": ["North", "East", "North", "South", "East"],
    "size": [12, 2, 6, 10, 7],
})

sizes = None
big = None
north_big = None
```

```python solution
import pandas as pd

sightings = pd.DataFrame({
    "creature": ["Dragon", "Goblin", "Troll", "Dragon", "Troll"],
    "region": ["North", "East", "North", "South", "East"],
    "size": [12, 2, 6, 10, 7],
})

sizes = sightings["size"]
big = sightings[sightings["size"] > 5]
north_big = sightings[(sightings["region"] == "North") & (sightings["size"] > 5)]
```

```python tests
import pandas as pd


def test_sizes():
    assert isinstance(sizes, pd.Series), "sizes should be a single column (a Series): sightings[\"size\"]"
    assert list(sizes) == [12, 2, 6, 10, 7], "sizes should hold the size column"


def test_big():
    assert isinstance(big, pd.DataFrame), "big should be a DataFrame of rows"
    assert list(big["size"]) == [12, 6, 10, 7], f"big should keep the sizes 12, 6, 10, 7, got {list(big['size'])}"
    assert list(big.columns) == ["creature", "region", "size"], "big should keep all columns"


def test_north_big():
    assert isinstance(north_big, pd.DataFrame), "north_big should be a DataFrame of rows"
    assert list(north_big["creature"]) == ["Dragon", "Troll"], f"north_big should be the North Dragon and the North Troll, got {list(north_big['creature'])}"
```

## Hints
- `sightings["size"]` with single brackets gives one column.
- `sightings[sightings["size"] > 5]` keeps only the matching rows.
- For two conditions: `sightings[(cond1) & (cond2)]` with parentheses around each condition.
