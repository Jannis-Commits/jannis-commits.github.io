---
title: np.where
type: code
runtime: any
check: tests
xp: 15
---
`np.where` is the array version of an `if/else`. It has two forms.

**Form 1: three arguments.** Pick from one of two options, element by element:

```python
import numpy as np

scores = np.array([45, 72, 38, 90])

np.where(scores >= 50, "pass", "fail")    # ['fail' 'pass' 'fail' 'pass']
np.where(scores >= 50, scores, 0)         # [ 0 72  0 90]
```

Read it as: `np.where(condition, value_if_true, value_if_false)`. The options can be single values or whole arrays of the same shape.

**Form 2: only the condition.** It returns the **positions** where the condition is `True`:

```python
idx = np.where(scores >= 50)[0]           # [1 3]
```

The result is a tuple with one index array per dimension. For a 1-D array take element `[0]`. This is handy when you need to know **where** things are, not just what they are.

Unlike mask filtering, the three-argument form keeps the array the same length, because every element gets an answer.

## Task

Using the array `scores`:

- `grades`: an array holding `"pass"` where the score is **at least 50** and `"fail"` otherwise.
- `boosted`: scores below 50 get **+10**, everyone else stays the same.
- `top_idx`: the index positions of the scores **at least 90** (a 1-D array).

```python starter
import numpy as np

scores = np.array([45, 72, 38, 95, 50, 91])

grades = None
boosted = None
top_idx = None
```

```python solution
import numpy as np

scores = np.array([45, 72, 38, 95, 50, 91])

grades = np.where(scores >= 50, "pass", "fail")
boosted = np.where(scores < 50, scores + 10, scores)
top_idx = np.where(scores >= 90)[0]
```

```python tests
import numpy as np


def test_grades():
    assert grades is not None and np.asarray(grades).tolist() == ["fail", "pass", "fail", "pass", "pass", "pass"], "grades should be ['fail', 'pass', 'fail', 'pass', 'pass', 'pass'] (50 counts as a pass)"


def test_boosted():
    assert boosted is not None and np.asarray(boosted).tolist() == [55, 72, 48, 95, 50, 91], "boosted should add 10 only to scores below 50: [55, 72, 48, 95, 50, 91]"


def test_top_idx():
    assert top_idx is not None, "top_idx is still None"
    assert isinstance(top_idx, np.ndarray), "top_idx should be an array: np.where(condition) returns a tuple, take its first element with [0]"
    assert top_idx.tolist() == [3, 5], "top_idx should be [3, 5]: the positions of 95 and 91"
```

## Hints
- `np.where(scores >= 50, "pass", "fail")` is `where(condition, if_true, if_false)`.
- For `boosted`, the "true" option is `scores + 10` and the "false" option is `scores` itself.
- With one argument, `np.where(scores >= 90)` returns a tuple. Grab the array inside with `[0]`.
