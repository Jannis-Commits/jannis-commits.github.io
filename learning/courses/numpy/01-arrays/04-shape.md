---
title: Shapes and Dimensions
type: output
runtime: any
xp: 10
---
Arrays can have more than one dimension. A 2D array is a table of rows and columns, and its **shape** tells you how many of each: `(rows, columns)`.

```python
import numpy as np

grid = np.array([[1, 2, 3],
                 [4, 5, 6]])
print(grid.shape)      # (2, 3): 2 rows, 3 columns
```

Useful relatives:

- `arr.reshape(rows, cols)` rearranges the same numbers into a new shape (the total count must stay the same).
- `arr.size` is the total number of elements.
- `arr.ndim` is the number of dimensions.
- `arr.sum(axis=0)` adds **down the columns**, `arr.sum(axis=1)` adds **along the rows**.

Read the spell below and predict the three lines of output.

```python show
import numpy as np

a = np.arange(12).reshape(3, 4)
print(a.shape)
print(a.sum(axis=0))
print(a.sum(axis=1))
```

`np.arange(12)` is `0..11`, laid out in 3 rows of 4:

```text
[[ 0  1  2  3]
 [ 4  5  6  7]
 [ 8  9 10 11]]
```

Type the output exactly as NumPy prints it, including the brackets. Arrays print with single spaces between numbers.

```text expected
(3, 4)
[12 15 18 21]
[ 6 22 38]
```
