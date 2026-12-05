---
title: "Boss: The Dice Tournament"
type: code
runtime: any
check: tests
xp: 50
boss: true
---
The Grand Dice Tournament has begun! Every player rolls a die several times, and the highest total takes the golden goblet. The referee (you) must run the rolls, build the scoreboard and report the stats, all with NumPy and no loops.

Tools you will need:

```python
rng = np.random.default_rng(seed)
rng.integers(1, 7, size=(players, rolls_each))   # a 2-D table of rolls
table.sum(axis=1)                                # one total per player (per row)
np.argmax(totals)                                # index of the highest total
np.bincount(table.ravel())                       # count each face over the whole table
```

## Task

Write five functions. `results` is a 2-D array: **one row per player**, one column per roll.

- `tournament(seed, players, rolls_each)` creates `np.random.default_rng(seed)` and returns the `results` table of d6 rolls with shape `(players, rolls_each)`. The same seed must always give the same table.
- `scoreboard(results)` returns each player's **total** as a 1-D array.
- `winner(results)` returns the **index** of the player with the highest total (as an `int`).
- `most_common_face(results)` returns the die face (1-6) that was rolled most often across all players (as an `int`).
- `summary(totals)` takes the 1-D array of totals and returns a dict with the keys `"mean"`, `"median"`, `"std"` and `"p90"` (the 90th percentile), all as plain floats.

```python starter
import numpy as np


def tournament(seed, players, rolls_each):
    pass


def scoreboard(results):
    pass


def winner(results):
    pass


def most_common_face(results):
    pass


def summary(totals):
    pass
```

```python solution
import numpy as np


def tournament(seed, players, rolls_each):
    rng = np.random.default_rng(seed)
    return rng.integers(1, 7, size=(players, rolls_each))


def scoreboard(results):
    return results.sum(axis=1)


def winner(results):
    return int(np.argmax(scoreboard(results)))


def most_common_face(results):
    counts = np.bincount(results.ravel(), minlength=7)
    return int(np.argmax(counts))


def summary(totals):
    return {
        "mean": float(np.mean(totals)),
        "median": float(np.median(totals)),
        "std": float(np.std(totals)),
        "p90": float(np.percentile(totals, 90)),
    }
```

```python tests
import numpy as np

FIXED = np.array([[1, 2, 3, 4],
                  [6, 6, 5, 6],
                  [2, 2, 2, 2],
                  [3, 6, 1, 1]])


def test_tournament_shape_and_range():
    t = tournament(3, 5, 8)
    assert isinstance(t, np.ndarray) and t.shape == (5, 8), "tournament(3, 5, 8) should return a table of shape (5, 8): one row per player"
    assert t.min() >= 1 and t.max() <= 6, "every roll must be between 1 and 6"


def test_tournament_seed():
    a = tournament(42, 4, 10)
    b = tournament(42, 4, 10)
    c = tournament(43, 4, 10)
    assert np.array_equal(a, b), "the same seed must give the same table: create np.random.default_rng(seed) INSIDE the function"
    assert not np.array_equal(a, c), "a different seed should give a different table"


def test_scoreboard():
    s = scoreboard(FIXED)
    assert np.asarray(s).tolist() == [10, 23, 8, 11], f"scoreboard should sum each row: [10, 23, 8, 11], got {s}"


def test_winner():
    w = winner(FIXED)
    assert w == 1, f"player 1 has the highest total (23), got {w}"
    assert winner(FIXED[::-1]) == 2, "after reversing the rows, the best player is at index 2"


def test_most_common_face():
    f = most_common_face(FIXED)
    assert f == 2, f"the most common face in FIXED is 2 (it appears 5 times), got {f}"
    other = np.array([[4, 4, 4], [1, 4, 2]])
    assert most_common_face(other) == 4, "in [[4, 4, 4], [1, 4, 2]] the most common face is 4"


def test_summary_keys():
    s = summary(np.array([10, 20, 30]))
    assert isinstance(s, dict), "summary must return a dict"
    for key in ("mean", "median", "std", "p90"):
        assert key in s, f"summary is missing the key {key!r}"


def test_summary_values():
    totals = np.array([10, 23, 8, 16])
    s = summary(totals)
    assert abs(s["mean"] - 14.25) < 1e-9, "mean of [10, 23, 8, 16] is 14.25"
    assert abs(s["median"] - 13.0) < 1e-9, "median of [10, 23, 8, 16] is 13.0"
    assert abs(s["std"] - float(np.std(totals))) < 1e-9, "std should be np.std(totals)"
    assert abs(s["p90"] - float(np.percentile(totals, 90))) < 1e-9, "p90 should be np.percentile(totals, 90)"
    assert all(type(v) is float for v in s.values()), "wrap each value in float(...) so the dict holds plain floats"
```

## Hints
- `tournament`: build the generator inside the function, then `rng.integers(1, 7, size=(players, rolls_each))`.
- `scoreboard` is a sum along `axis=1` (across the columns of each row). `winner` is `int(np.argmax(...))` of that.
- `most_common_face`: `np.bincount(results.ravel())` counts every face, and `np.argmax` of the counts is the face itself (index = face). Use `minlength=7` to be safe.
- `summary`: `np.mean`, `np.median`, `np.std` and `np.percentile(totals, 90)`, each wrapped in `float(...)`.
