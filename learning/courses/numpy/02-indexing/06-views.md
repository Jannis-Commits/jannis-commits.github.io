---
title: Views vs Copies
type: code
runtime: any
check: tests
xp: 15
---
Here is a NumPy surprise that has caught many an adventurer. A **slice is a view**: it does not copy the numbers, it just looks at the same memory through a window. Change the view and the original changes too!

```python
import numpy as np

a = np.array([1, 2, 3, 4, 5, 6])
window = a[:3]
window[0] = 99
print(a)        # [99  2  3  4  5  6]   <- the original changed!
```

That is fast and memory-friendly, but dangerous if you did not expect it. When you want an independent array, ask for a **copy**:

```python
b = np.array([1, 2, 3, 4, 5, 6])
safe = b[:3].copy()
safe[0] = 99
print(b)        # [1 2 3 4 5 6]   <- untouched
```

Rule of thumb:

- **Slices** (`a[2:5]`, `a[:, 1]`) are **views**.
- **Fancy indexing** (`a[[0, 2]]`) and `.copy()` give **copies**.

You can check with `np.shares_memory(x, y)`, which is `True` when two arrays use the same numbers.

## Task

The code below is meant to (1) deliberately change the first element of `stash` through the view `top`, and (2) wipe a **backup** of the last three elements **without** harming `stash`. But `backup` is a view, so wiping it also wipes the loot in `stash`!

Fix the bug so that `stash` ends up as `[99, 20, 30, 40, 50, 60]` and `backup` is `[0, 0, 0]`.

```python starter
import numpy as np

stash = np.array([10, 20, 30, 40, 50, 60])

top = stash[:3]
top[0] = 99            # on purpose: this SHOULD change stash

backup = stash[3:]     # bug: this is only a view
backup[:] = 0          # wipe the backup
```

```python solution
import numpy as np

stash = np.array([10, 20, 30, 40, 50, 60])

top = stash[:3]
top[0] = 99            # on purpose: this SHOULD change stash

backup = stash[3:].copy()
backup[:] = 0          # wipe the backup
```

```python tests
import numpy as np


def test_stash_survives():
    assert stash.tolist() == [99, 20, 30, 40, 50, 60], f"stash should be [99, 20, 30, 40, 50, 60] but is {stash.tolist()}. Did wiping backup damage it?"


def test_backup_wiped():
    assert backup.tolist() == [0, 0, 0], "backup should be [0, 0, 0]"


def test_backup_is_copy():
    assert not np.shares_memory(backup, stash), "backup must be a real copy. Use .copy()"


def test_top_is_view():
    assert np.shares_memory(top, stash), "keep `top` as a plain slice (a view): it is supposed to change stash"
```

## Hints
- Only one line needs to change: the one that creates `backup`.
- A copy is made by calling the `.copy()` method on the array (or on the slice).
- `stash[3:].copy()` slices first and then copies the result.
