---
title: Checkpoint
type: quiz
runtime: any
xp: 10
---
Four questions on math and broadcasting before the Potion Shop. Answer them all correctly to pass.

```quiz
? What is the shape of `a + b` when `a` has shape `(3, 1)` and `b` has shape `(1, 4)`?
- It raises a `ValueError`
- `(3, 1)`
- `(1, 4)`
* `(3, 4)`
> Dimensions of size 1 are stretched to match the other array, so `(3, 1)` and `(1, 4)` broadcast to `(3, 4)`.
```

```quiz
? What happens with `np.array([1, 2, 3]) + np.array([10, 20, 30, 40])`?
- It returns `[11 22 33 40]`
- It returns `[11 22 33]`
* A `ValueError`: shapes `(3,)` and `(4,)` cannot be broadcast
- It returns a `(3, 4)` table
> Neither dimension is 1 and they are not equal (3 vs 4), so the broadcasting rules fail. To get a table you would first reshape one array into a column.
```

```quiz
? For `m = np.array([[1, 2, 3], [4, 5, 6]])`, what does `m.sum(axis=0)` return?
- `21`
- `[ 6 15]`
* `[5 7 9]`
- `[[1 2 3] [4 5 6]]`
> `axis=0` collapses the rows, leaving one total per **column**: 1+4, 2+5, 3+6. The per-row totals `[6 15]` would be `axis=1`.
```

```quiz
? Which expression computes the dot product of two 1-D arrays `a` and `b` of equal length?
- `a * b`
- `a + b`
* `a @ b`
- `a ** b`
> `a @ b` (or `np.dot(a, b)`) multiplies pairs and adds them up into one number. `a * b` multiplies element by element and still gives an array.
```
