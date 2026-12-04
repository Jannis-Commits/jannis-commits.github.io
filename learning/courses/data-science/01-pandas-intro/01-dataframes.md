---
title: Your First DataFrame
type: code
runtime: any
check: tests
xp: 15
---
Data scientists are the cartographers of the information age. Their favourite map table is the pandas **DataFrame**: rows and columns, like a spreadsheet inside Python.

The easiest way to build one is from a dict where every key is a column name and every value is a list of that column's data:

```python
import pandas as pd

heroes = pd.DataFrame({
    "name": ["Mira", "Bram", "Tess"],
    "level": [5, 3, 8],
})

print(heroes)
print(heroes.shape)      # (3, 2): 3 rows, 2 columns
print(heroes.columns)    # the column names
```

Each column is a **Series** (a labelled list), and you reach it with `heroes["level"]`. Some more first-aid methods: `heroes.head(2)` shows the first 2 rows, and `heroes.describe()` summarises the numeric columns.

## Task

The guild keeps a list of monster sightings. Build a DataFrame called `sightings` with exactly these columns and rows:

| creature | region | size |
|---|---|---|
| Dragon | North | 12 |
| Goblin | East | 2 |
| Troll | North | 6 |
| Dragon | South | 10 |

Column names: `creature`, `region`, `size`.

```python starter
import pandas as pd

sightings = None
```

```python solution
import pandas as pd

sightings = pd.DataFrame({
    "creature": ["Dragon", "Goblin", "Troll", "Dragon"],
    "region": ["North", "East", "North", "South"],
    "size": [12, 2, 6, 10],
})
```

```python tests
import pandas as pd


def test_is_dataframe():
    assert isinstance(sightings, pd.DataFrame), "sightings must be a pandas DataFrame (use pd.DataFrame({...}))"


def test_columns():
    assert list(sightings.columns) == ["creature", "region", "size"], f"columns should be creature, region, size, got {list(sightings.columns)}"


def test_shape():
    assert sightings.shape == (4, 3), f"expected 4 rows and 3 columns, got {sightings.shape}"


def test_values():
    assert list(sightings["creature"]) == ["Dragon", "Goblin", "Troll", "Dragon"], "creature column has the wrong values"
    assert list(sightings["region"]) == ["North", "East", "North", "South"], "region column has the wrong values"
    assert list(sightings["size"]) == [12, 2, 6, 10], "size column has the wrong values"
```

## Hints
- `pd.DataFrame({...})` takes a dict. Each key is a column name, and each value is a list with one entry per row.
- All lists must have the same length (4 here).
- Order the data row by row: the first entries of each list make up the first row (Dragon, North, 12).
