---
title: Slicing Grids
type: output
runtime: any
xp: 10
---
In 2-D you slice **each direction separately**, with a comma between them: `grid[row_slice, col_slice]`.

```python
import numpy as np

g = np.arange(1, 13).reshape(3, 4)
# [[ 1  2  3  4]
#  [ 5  6  7  8]
#  [ 9 10 11 12]]

print(g[:2, :2])   # top-left 2x2 block
print(g[1:, 2])    # rows 1 and 2, column 2
```

The first slice chooses rows, the second chooses columns. A plain number (like the `2` above) selects a single row or column, and that direction disappears from the result, so `g[1:, 2]` is a 1-D array.

Predict what this spell prints. The grid `g` is the one drawn above.

```python show
import numpy as np

g = np.arange(1, 13).reshape(3, 4)
print(g[:2, 1:3])
print(g[:, -1])
print(g[1, ::2])
```

Hints for the prediction:

- `g[:2, 1:3]` means rows 0 and 1, columns 1 and 2: a 2x2 block, which NumPy prints over two lines.
- `g[:, -1]` is the last column. NumPy pads numbers to the same width, so a lone `4` in a list with `12` prints as ` 4`.
- `g[1, ::2]` is row 1, every second element.

Type the output exactly as NumPy prints it.

```text expected
[[2 3]
 [6 7]]
[ 4  8 12]
[5 7]
```
