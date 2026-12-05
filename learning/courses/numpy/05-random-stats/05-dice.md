---
title: Simulating Dice
type: code
runtime: any
check: tests
xp: 15
---
Why roll 600 dice by hand when NumPy can do it in a blink? Simulating many random events and looking at the results is a powerful trick.

```python
import numpy as np

rng = np.random.default_rng(1)
rolls = rng.integers(1, 7, size=600)     # 600 rolls of a d6
```

How often did each face come up? `np.bincount` counts how many times each whole number appears:

```python
counts = np.bincount(rolls)      # index = the number, value = how often
print(counts)                    # slot 0 is always 0, since no die shows 0
print(counts[1:])                # slots 1..6: the six faces
```

To count one face, a comparison does the trick: `(rolls == 6).sum()` counts the sixes (`True` counts as 1).

With a fair die you expect about 100 of each face, but not exactly 100. Random data wobbles around the expectation, and the wobble is part of the fun.

## Task

Roll the dice and tally them up:

- `rolls`: **600** rolls of a six-sided die, drawn from `rng`.
- `counts`: an array of **6** numbers: how often face 1, 2, ... 6 came up (use `np.bincount` and drop slot 0).
- `sixes`: how many rolls were a 6.

```python starter
import numpy as np

rng = np.random.default_rng(2024)

rolls = None
counts = None
sixes = None
```

```python solution
import numpy as np

rng = np.random.default_rng(2024)

rolls = rng.integers(1, 7, size=600)
counts = np.bincount(rolls)[1:]
sixes = (rolls == 6).sum()
```

```python tests
import numpy as np


def test_rolls():
    assert isinstance(rolls, np.ndarray) and rolls.shape == (600,), "rolls should be an array of 600 numbers"
    assert rolls.min() >= 1 and rolls.max() <= 6, "every roll must be between 1 and 6 (integers(1, 7) excludes 7)"


def test_counts():
    assert isinstance(counts, np.ndarray) and counts.shape == (6,), "counts should have 6 entries, one per face (drop slot 0 with [1:])"
    assert int(counts.sum()) == 600, "the counts must add up to the 600 rolls"
    expected = [int((rolls == face).sum()) for face in range(1, 7)]
    assert counts.tolist() == expected, "counts[0] is how many 1s, counts[1] how many 2s, ... counts[5] how many 6s"


def test_sixes():
    assert int(sixes) == int((rolls == 6).sum()), "sixes should be the number of rolls equal to 6"
    assert int(sixes) == int(counts[5]), "sixes should match the last entry of counts"
```

## Hints
- `rng.integers(1, 7, size=600)` rolls the dice.
- `np.bincount(rolls)` has 7 slots (0 to 6). Slice with `[1:]` to keep only the faces.
- `(rolls == 6).sum()` counts the sixes.
