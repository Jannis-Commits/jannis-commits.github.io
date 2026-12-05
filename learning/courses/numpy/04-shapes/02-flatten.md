---
title: Flatten and ravel
type: output
runtime: any
xp: 10
---
The opposite of reshaping into a grid: squash any array down to **1-D**, row by row. NumPy has two spells for it:

```python
import numpy as np

g = np.array([[1, 2],
              [3, 4]])

g.flatten()    # [1 2 3 4]   always returns a COPY
g.ravel()      # [1 2 3 4]   returns a VIEW when it can (and usually can)
```

The results look the same, but remember the lesson on views and copies:

- `flatten()` hands you an **independent copy**. Changing it leaves the original alone.
- `ravel()` normally gives you a **view**. Changing it changes the original.

Use `flatten()` when you will modify the result and want safety, and `ravel()` when you only read it (it is faster, because nothing is copied).

Predict the output of this spell. Think about which of the two touches the original!

```python show
import numpy as np

g = np.array([[1, 2],
              [3, 4]])

flat = g.flatten()
flat[0] = 99
print(g[0, 0])

rav = g.ravel()
rav[1] = 77
print(g[0, 1])

print(g.ravel().tolist())
print(flat.shape)
```

Note that `.tolist()` prints a normal Python list, with commas.

```text expected
1
77
[1, 77, 3, 4]
(4,)
```
