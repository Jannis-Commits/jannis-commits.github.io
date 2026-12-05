---
title: Mean and Median
type: code
runtime: any
check: tests
xp: 10
---
Two numbers can summarise a whole pile of data: the **mean** and the **median**.

```python
import numpy as np

gold = np.array([10, 12, 11, 13, 500])

np.mean(gold)      # 109.2   add everything up, divide by the count
np.median(gold)    # 12.0    sort, then take the middle one
```

The mean is the "fair share": if all the gold were pooled and split evenly, everyone would get 109.2. The median is the **middle value** of the sorted data. If the count is even, it is the average of the two middle values.

Notice what happened above: one huge treasure (500) drags the mean far away from what a typical quest pays. The median barely moves. When your data has a few extreme outliers, the median tells the more honest story.

Arrays also have methods: `gold.mean()` does the same as `np.mean(gold)`. The median is only available as the function `np.median(gold)`.

## Task

The guild paid these rewards (in gold) for recent quests. Compute:

- `avg`: the mean reward.
- `mid`: the median reward.
- `gap`: how much larger the mean is than the median (`avg - mid`).

```python starter
import numpy as np

rewards = np.array([20, 25, 22, 30, 28, 24, 400])

avg = None
mid = None
gap = None
```

```python solution
import numpy as np

rewards = np.array([20, 25, 22, 30, 28, 24, 400])

avg = np.mean(rewards)
mid = np.median(rewards)
gap = avg - mid
```

```python tests
import numpy as np


def test_avg():
    assert avg is not None and abs(float(avg) - 78.4285714) < 0.001, "avg should be the mean of all rewards (about 78.43)"


def test_mid():
    assert mid is not None and float(mid) == 25.0, "mid should be the median: sort the rewards and take the middle one (25)"


def test_gap():
    assert gap is not None and abs(float(gap) - 53.4285714) < 0.001, "gap should be avg - mid (about 53.43)"
```

## Hints
- `np.mean(rewards)` or `rewards.mean()`.
- `np.median(rewards)` has no method form, so call the function.
- `gap` is plain subtraction of the two numbers you already have.
