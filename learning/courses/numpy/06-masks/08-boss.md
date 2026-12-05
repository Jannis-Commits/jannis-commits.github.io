---
title: "Boss: Sensor Cleanup"
type: code
runtime: any
check: tests
xp: 50
boss: true
---
The wizards' tower has a weather sensor on the roof, but a gremlin has been chewing on the wires. Among the good readings sit impossible values like `-999.0` (a dead sensor) and `120.0` (a boiling sensor on a cold night). A valid temperature here lies between **0 and 50** degrees (both included).

Your mission: clean the data and report. Tools of the trade:

```python
bad = (r < 0) | (r > 50)        # mask of impossible readings
good = r[~bad]                  # only the trustworthy readings
np.clip(r, 0, 50)               # squeeze everything into the valid range
np.where(bad, replacement, r)   # swap out the bad ones
```

## Task

Write four functions. Each gets a 1-D float array `readings`, and **none may change the input array**.

- `bad_mask(readings)` returns a boolean mask that is `True` for impossible readings (below 0 or above 50).
- `clip_readings(readings)` returns the readings clipped into the range 0 to 50.
- `fill_with_mean(readings)` returns a new array where every impossible reading is replaced by the **mean of the good readings**.
- `report(readings)` returns a dict with the keys `"bad"` (how many impossible readings, an `int`), `"mean"`, `"min"` and `"max"` (statistics of the array after `fill_with_mean`, as plain `float`s).

```python starter
import numpy as np


def bad_mask(readings):
    pass


def clip_readings(readings):
    pass


def fill_with_mean(readings):
    pass


def report(readings):
    pass
```

```python solution
import numpy as np


def bad_mask(readings):
    return (readings < 0) | (readings > 50)


def clip_readings(readings):
    return np.clip(readings, 0, 50)


def fill_with_mean(readings):
    bad = bad_mask(readings)
    good_mean = readings[~bad].mean()
    return np.where(bad, good_mean, readings)


def report(readings):
    cleaned = fill_with_mean(readings)
    return {
        "bad": int(bad_mask(readings).sum()),
        "mean": float(cleaned.mean()),
        "min": float(cleaned.min()),
        "max": float(cleaned.max()),
    }
```

```python tests
import numpy as np

RAW = np.array([21.5, 22.0, -999.0, 23.5, 80.0, 22.5, 21.0, 120.0, 20.5, 24.0])
GOOD = [21.5, 22.0, 23.5, 22.5, 21.0, 20.5, 24.0]
GOOD_MEAN = sum(GOOD) / len(GOOD)


def test_bad_mask():
    m = np.asarray(bad_mask(RAW.copy()))
    assert m.dtype == bool, "bad_mask must return a boolean array (a mask)"
    assert m.tolist() == [False, False, True, False, True, False, False, True, False, False], "bad_mask should be True for -999.0, 80.0 and 120.0 only"


def test_bad_mask_edges():
    m = np.asarray(bad_mask(np.array([0.0, 50.0, -0.1, 50.1])))
    assert m.tolist() == [False, False, True, True], "0 and 50 are valid; -0.1 and 50.1 are not"


def test_clip():
    out = np.asarray(clip_readings(RAW.copy()))
    assert out.tolist() == [21.5, 22.0, 0.0, 23.5, 50.0, 22.5, 21.0, 50.0, 20.5, 24.0], "clip_readings should squeeze values into 0..50"


def test_fill_with_mean():
    out = np.asarray(fill_with_mean(RAW.copy()))
    assert out.shape == RAW.shape, "the cleaned array must have the same length as the input"
    assert np.allclose(out[[2, 4, 7]], GOOD_MEAN), f"bad readings should become the mean of the good ones ({GOOD_MEAN:.3f})"
    assert np.allclose(out[[0, 1, 3, 5, 6, 8, 9]], GOOD), "good readings must stay untouched"


def test_input_unchanged():
    data = RAW.copy()
    bad_mask(data)
    clip_readings(data)
    fill_with_mean(data)
    report(data)
    assert np.array_equal(data, RAW), "the functions must not modify the input array: work on copies (np.clip and np.where return new arrays)"


def test_report():
    r = report(RAW.copy())
    assert isinstance(r, dict), "report must return a dict"
    for key in ("bad", "mean", "min", "max"):
        assert key in r, f"report is missing the key {key!r}"
    assert r["bad"] == 3, f"report['bad'] should be 3, got {r['bad']}"
    assert abs(r["mean"] - GOOD_MEAN) < 1e-9, f"after filling with the mean of the good values, the overall mean stays {GOOD_MEAN:.3f}"
    assert abs(r["min"] - 20.5) < 1e-9, "min of the cleaned data should be 20.5"
    assert abs(r["max"] - 24.0) < 1e-9, "max of the cleaned data should be 24.0"
    assert type(r["bad"]) is int and type(r["mean"]) is float, "use int(...) for 'bad' and float(...) for the statistics"
```

## Hints
- `bad_mask`: combine two comparisons with `|` and put each in parentheses: `(readings < 0) | (readings > 50)`.
- `fill_with_mean`: compute the mean of only the good values with `readings[~bad].mean()`, then `np.where(bad, that_mean, readings)`.
- `report`: call your own functions. `bad_mask(readings).sum()` counts the bad ones, and the stats come from the filled array. Wrap results in `int(...)` / `float(...)`.
