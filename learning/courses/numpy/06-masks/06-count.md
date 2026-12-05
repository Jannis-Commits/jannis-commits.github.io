---
title: Counting with Masks
type: code
runtime: any
check: tests
xp: 15
---
A mask answers "which ones?". Often you just want "how many?" or "is there any?". Since `True` is 1 and `False` is 0, masks are easy to count:

```python
import numpy as np

hp = np.array([0, 35, 80, 0, 55])
alive = hp > 0

alive.sum()                 # 3   how many are alive
np.count_nonzero(alive)     # 3   the same, spelled out
alive.mean()                # 0.6 the fraction that is alive (3 of 5)
alive.any()                 # True    is at least one alive?
alive.all()                 # False   is everyone alive?
```

- `.sum()` or `np.count_nonzero(mask)` counts the `True` values.
- `.mean()` gives the **fraction** of `True` values: handy for percentages.
- `.any()` is `True` if **at least one** element is `True`.
- `.all()` is `True` only if **every** element is `True`.

You can also apply `any` and `all` straight to a comparison: `(hp < 0).any()` asks "is anything negative?".

## Task

After a battle the party's hit points are in `hp`. Compute:

- `alive_count`: how many heroes have **more than 0** HP.
- `alive_share`: the **fraction** of heroes with more than 0 HP (a number from 0 to 1).
- `any_critical`: `True` if **any** hero has HP **below 10**.
- `all_alive`: `True` if **every** hero has more than 0 HP.

```python starter
import numpy as np

hp = np.array([0, 35, 80, 0, 55, 8, 100, 42])

alive_count = None
alive_share = None
any_critical = None
all_alive = None
```

```python solution
import numpy as np

hp = np.array([0, 35, 80, 0, 55, 8, 100, 42])

alive = hp > 0
alive_count = alive.sum()
alive_share = alive.mean()
any_critical = (hp < 10).any()
all_alive = alive.all()
```

```python tests
import numpy as np


def test_alive_count():
    assert alive_count is not None and int(alive_count) == 6, "alive_count should be 6: count the heroes with HP above 0"


def test_alive_share():
    assert alive_share is not None and abs(float(alive_share) - 0.75) < 1e-9, "alive_share should be 0.75 (6 of 8)"


def test_any_critical():
    assert any_critical is not None and bool(any_critical) is True, "any_critical should be True: someone has HP below 10"


def test_all_alive():
    assert all_alive is not None and bool(all_alive) is False, "all_alive should be False: two heroes have 0 HP"
```

## Hints
- `alive = hp > 0` is your mask. `alive.sum()` counts it and `alive.mean()` gives the share.
- `(hp < 10).any()` asks whether at least one element passes.
- `alive.all()` is only `True` if no element fails.
