---
title: Checkpoint
type: quiz
runtime: any
xp: 10
---
Four questions about masks. Get them all right to open the gate to the boss.

```quiz
? What is `a[a > 3]` when `a = np.array([1, 5, 2, 8])`?
- `[False True False True]`
* `[5 8]`
- `[1 2]`
- `[1 5 2 8]`
> `a > 3` is the mask `[False True False True]`. Indexing with it keeps the elements where the mask is `True`: `[5 8]`.
```

```quiz
? Which line correctly selects the values of `x` that are between 2 and 9?
- `x[x > 2 and x < 9]`
- `x[x > 2 & x < 9]`
* `x[(x > 2) & (x < 9)]`
- `x[(x > 2) && (x < 9)]`
> Use `&` for "and" on arrays, with each comparison in parentheses. Plain `and` raises an error and `&&` doesn't exist in Python.
```

```quiz
? What does `np.where(a > 0, a, 0)` do?
- Returns the positions where `a` is positive
* Keeps the positive values and replaces everything else with 0
- Removes the non-positive values from the array
- Raises an error, because `where` needs one argument
> With three arguments, `np.where` chooses element by element between the second and third. The result keeps the original length.
```

```quiz
? You have a mask `m` of 10 booleans. What does `m.mean()` return?
- The index of the first `True`
- The number of `True` values
* The fraction of values that are `True`
- Always 0.5
> `True` is 1 and `False` is 0, so the mean is the share of `True` values. `m.sum()` would give the count.
```
