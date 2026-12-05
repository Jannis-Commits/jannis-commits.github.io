---
title: "Spread: std and var"
type: output
runtime: any
xp: 10
---
The mean tells you where the data is centred. But two armies can have the same average strength and still be very different: one is made of identical soldiers, the other of weaklings and giants. We need a number for the **spread**.

- **Variance** (`var`) is the average of the *squared* distances from the mean.
- **Standard deviation** (`std`) is the square root of the variance. It is in the same unit as your data, so it is easier to read.

```python
import numpy as np

a = np.array([1, 5, 9])
print(a.mean())   # 5.0
print(a.var())    # 10.666666666666666
print(a.std())    # 3.265986323710904
```

A small `std` means the values hug the mean. A big `std` means they are scattered. If every value is identical, the `std` is exactly `0.0`.

(By default NumPy divides by the count `n`. Pass `ddof=1` to divide by `n - 1`, which statisticians use for samples. We will stay with the default.)

Predict what this spell prints. The values are chosen so the answers are tidy. We use `float(...)` so the numbers print as plain Python floats.

```python show
import numpy as np

a = np.array([2, 4, 4, 4, 5, 5, 7, 9])
print(float(a.mean()))
print(float(a.std()))
print(float(a.var()))
print(float(np.array([6, 6, 6]).std()))
```

Hint: the squared distances from the mean (5) are 9, 1, 1, 1, 0, 0, 4, 16.

```text expected
5.0
2.0
4.0
0.0
```
