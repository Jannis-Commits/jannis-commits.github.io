---
title: Comparing Arrays
type: output
runtime: any
xp: 10
---
In plain Python, `5 > 3` is a single `True` or `False`. In NumPy, a comparison between an array and a number is done **element by element**, and the answer is a whole array of booleans:

```python
import numpy as np

hp = np.array([30, 80, 55, 10])
print(hp > 50)
```

That prints `[False  True  True False]`: one `True`/`False` per element. This boolean array is called a **mask**. The usual comparison operators all work: `>`, `>=`, `<`, `<=`, `==` and `!=`.

Masks are numbers in disguise: `True` counts as 1 and `False` as 0. So `mask.sum()` tells you how many elements passed the test.

Note how NumPy prints booleans: each one is padded so the columns line up, so `True` gets an extra leading space (`False` is five letters, `True` is four).

Predict the three lines this spell prints.

```python show
import numpy as np

a = np.array([5, 12, 8, 20, 3])
print(a > 7)
print(a == 8)
print((a > 7).sum())
```

Type the output exactly as NumPy prints it, including the spacing inside the brackets.

```text expected
[False  True  True  True False]
[False False  True False False]
3
```
