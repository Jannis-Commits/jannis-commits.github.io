---
title: Broadcasting a Number
type: output
runtime: any
xp: 10
---
Why does `a + 10` work, when `10` is a single number and `a` is a whole array? NumPy **broadcasts** the number: it behaves as if `10` were stretched into an array of the same shape, `[10, 10, 10]`, and then adds element by element. (It does not really build that array, so it is quick and uses no extra memory.)

```python
import numpy as np

a = np.array([1, 2, 3])
print(a + 10)      # [11 12 13]
print(a * 3)       # [3 6 9]
```

Broadcasting also works with **expressions** that mix several operators. NumPy follows the usual order of operations, and the result of each step is a whole array again.

Pay attention to the *type* of the numbers: `/` always gives floats, and NumPy prints floats with a decimal point, aligned with the others. For example `[0.5 1.  1.5]` (the `1.` stands for `1.0`).

Predict the output of this spell, one line per `print`.

```python show
import numpy as np

a = np.array([1, 2, 3])
print(a + 10)
print(a * 2 - 1)
print(a ** 2)
print(a / 2)
```

Type exactly what NumPy prints.

```text expected
[11 12 13]
[1 3 5]
[1 4 9]
[0.5 1.  1.5]
```
