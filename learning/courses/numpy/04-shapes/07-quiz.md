---
title: Checkpoint
type: quiz
runtime: any
xp: 10
---
Four questions about reshaping and combining before the Tile Mosaic. Answer them all correctly to pass.

```quiz
? What is the shape of `np.arange(12).reshape(-1, 4)`?
- `(4, 3)`
- `(12, 4)`
* `(3, 4)`
- It raises a `ValueError`
> `-1` means "work it out": 12 numbers in rows of 4 make 3 rows, so `(3, 4)`.
```

```quiz
? Which statement about `flatten()` and `ravel()` is correct?
- Both always return views
- `ravel()` always returns a copy, `flatten()` a view
* `flatten()` always returns a copy, `ravel()` usually returns a view
- Both flatten to 2-D
> `flatten()` is the safe one: an independent copy. `ravel()` avoids copying when possible, so changing its result can change the original.
```

```quiz
? Given `a` with shape `(2, 3)` and `b` with shape `(2, 3)`, what is the shape of `np.concatenate([a, b], axis=1)`?
- `(4, 3)`
- `(2, 3)`
* `(2, 6)`
- `(2, 2, 3)`
> Concatenating along axis 1 adds up the columns: 3 + 3 = 6, and the rows stay at 2. (`axis=0` would give `(4, 3)`, and a new axis like `(2, 2, 3)` is what `np.stack` creates.)
```

```quiz
? What does this code return?
~~~python
a = np.arange(6)
parts = np.split(a, [2])
~~~
- `[0 1]`
- Three arrays of two elements each
* A list of two arrays: `[0 1]` and `[2 3 4 5]`
- It raises an error because 6 does not divide by 2
> A list of cut positions means "cut before index 2", giving two pieces. Only a plain integer like `np.split(a, 3)` requires an even division.
```
