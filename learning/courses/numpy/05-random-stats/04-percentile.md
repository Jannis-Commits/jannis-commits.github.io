---
title: Percentiles
type: code
runtime: any
check: tests
xp: 15
---
The **median** is the value that half of the data falls below. A **percentile** generalises that idea: the 90th percentile is the value that 90% of the data falls below.

```python
import numpy as np

times = np.array([12, 15, 11, 30, 14, 13, 18, 16, 45, 12, 17])

np.percentile(times, 50)         # 15.0  the median
np.percentile(times, 90)         # 30.0  only the slowest 10% are above this
np.percentile(times, [25, 75])   # [12.5 17.5]  several at once
```

Pass a **list** of percentiles and you get an array back. The 25th and 75th percentiles are the **quartiles**: `q1` and `q3`. The distance between them, `q3 - q1`, is the **interquartile range (IQR)**, a spread measure that ignores extreme outliers.

Percentiles answer questions like "how slow is a slow delivery?" without being thrown off by one freak result.

## Task

These are the delivery times (in minutes) of the guild's messenger birds. Compute:

- `p90`: the 90th percentile.
- `q1` and `q3`: the 25th and 75th percentiles (as two separate numbers).
- `iqr`: `q3 - q1`.

```python starter
import numpy as np

times = np.array([12, 15, 11, 30, 14, 13, 18, 16, 45, 12, 17])

p90 = None
q1 = None
q3 = None
iqr = None
```

```python solution
import numpy as np

times = np.array([12, 15, 11, 30, 14, 13, 18, 16, 45, 12, 17])

p90 = np.percentile(times, 90)
q1, q3 = np.percentile(times, [25, 75])
iqr = q3 - q1
```

```python tests
import numpy as np

DATA = np.array([12, 15, 11, 30, 14, 13, 18, 16, 45, 12, 17])


def test_p90():
    assert p90 is not None and abs(float(p90) - float(np.percentile(DATA, 90))) < 1e-9, "p90 should be np.percentile(times, 90)"


def test_quartiles():
    assert q1 is not None and abs(float(q1) - 12.5) < 1e-9, "q1 should be the 25th percentile (12.5)"
    assert q3 is not None and abs(float(q3) - 17.5) < 1e-9, "q3 should be the 75th percentile (17.5)"


def test_iqr():
    assert iqr is not None and abs(float(iqr) - 5.0) < 1e-9, "iqr should be q3 - q1 (5.0)"
```

## Hints
- `np.percentile(times, 90)` takes the data first, then the percentile (0 to 100).
- Pass a list, `np.percentile(times, [25, 75])`, and unpack the result into two names: `q1, q3 = ...`.
- `iqr = q3 - q1`.
