---
title: Boolean Masks
type: code
runtime: any
check: tests
xp: 15
---
A mask is not just for looking at. Put it inside the square brackets and NumPy keeps only the elements where the mask is `True`:

```python
import numpy as np

hp = np.array([30, 80, 55, 10, 95])

strong = hp[hp >= 50]     # [80 55 95]
```

Read it as "the elements of `hp` where `hp >= 50`". The result is a **new** array holding copies of the matching values, usually shorter than the original.

You can also use a mask on the left side of an assignment to change only the chosen elements **in place**:

```python
hp[hp < 20] = 20          # anyone below 20 is raised to 20
```

You can store a mask in a variable first: `alive = hp > 0`, and then use `hp[alive]`.

## Task

The party's hit points are below. A bug glitched some heroes into negative HP.

- `strong`: a new array with only the HP values **greater than 60**.
- `fixed`: a copy of `hp` where every **negative** value is set to `0`.

Do not change `hp` itself: build `fixed` from `hp.copy()`.

```python starter
import numpy as np

hp = np.array([45, -10, 90, 70, -3, 60, 25])

strong = None
fixed = None
```

```python solution
import numpy as np

hp = np.array([45, -10, 90, 70, -3, 60, 25])

strong = hp[hp > 60]
fixed = hp.copy()
fixed[fixed < 0] = 0
```

```python tests
import numpy as np


def test_strong():
    assert strong is not None and np.asarray(strong).tolist() == [90, 70], "strong should hold only the values above 60: [90, 70]"


def test_fixed():
    assert fixed is not None, "fixed is still None"
    assert np.asarray(fixed).tolist() == [45, 0, 90, 70, 0, 60, 25], "fixed should be hp with the negatives replaced by 0"


def test_original_untouched():
    assert hp.tolist() == [45, -10, 90, 70, -3, 60, 25], "hp must stay unchanged: work on hp.copy()"
```

## Hints
- `hp[hp > 60]` keeps the elements for which the test is `True`.
- Start with `fixed = hp.copy()` so the original stays safe.
- `fixed[fixed < 0] = 0` assigns 0 to every element selected by the mask.
