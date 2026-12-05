---
title: Combining Conditions
type: code
runtime: any
check: tests
xp: 15
---
What if a hero must be both strong **and** fast? You need to combine masks. Python's `and`, `or` and `not` do **not** work on arrays (they raise an error about ambiguous truth values). Use the element-wise operators instead:

| Meaning | Operator |
|---|---|
| both | `&` |
| either | `\|` |
| opposite | `~` |

```python
import numpy as np

temps = np.array([-5, 12, 18, 25, 31, 40])

mild = temps[(temps >= 10) & (temps <= 30)]     # [12 18 25]
wild = temps[(temps < 0) | (temps > 35)]        # [-5 40]
cold = temps < 10
not_cold = temps[~cold]                         # [12 18 25 31 40]
```

**Always wrap each comparison in parentheses.** `&` and `|` bind tighter than `>` and `<`, so `temps >= 10 & temps <= 30` is parsed in a surprising way and fails.

`~` flips every `True` to `False` and vice versa. It is meant for boolean arrays only.

## Task

Here are the daily temperatures at the Frost Keep (in degrees):

- `comfy`: the temperatures that are **at least 10 and at most 25**.
- `harsh`: the temperatures that are **below 0 or above 30**.
- `not_hot`: every temperature that is **not above 25** (use `~`).

```python starter
import numpy as np

temps = np.array([-8, 3, 10, 14, 25, 27, 31, 0, 22])

comfy = None
harsh = None
not_hot = None
```

```python solution
import numpy as np

temps = np.array([-8, 3, 10, 14, 25, 27, 31, 0, 22])

comfy = temps[(temps >= 10) & (temps <= 25)]
harsh = temps[(temps < 0) | (temps > 30)]
hot = temps > 25
not_hot = temps[~hot]
```

```python tests
import numpy as np


def test_comfy():
    assert comfy is not None and np.asarray(comfy).tolist() == [10, 14, 25, 22], "comfy should be [10, 14, 25, 22] (both ends included)"


def test_harsh():
    assert harsh is not None and np.asarray(harsh).tolist() == [-8, 31], "harsh should be [-8, 31]: below 0 OR above 30"


def test_not_hot():
    assert not_hot is not None and np.asarray(not_hot).tolist() == [-8, 3, 10, 14, 25, 0, 22], "not_hot should hold every value that is not above 25"
```

## Hints
- `(temps >= 10) & (temps <= 25)`: two comparisons, each in its own brackets, joined by `&`.
- For "or" use `|`, again with parentheses around each side.
- Make the mask `hot = temps > 25` first, then `temps[~hot]` keeps everything else.
