---
title: Checkpoint
type: quiz
runtime: any
xp: 10
---
Time to test your indexing skills before the Treasure Grid. Answer all questions correctly to pass.

```quiz
? Given `a = np.array([10, 20, 30, 40, 50])`, what is `a[-2]`?
- `50`
* `40`
- `30`
- `20`
> `-1` is the last element (`50`), so `-2` is the one before it: `40`.
```

```quiz
? Given this grid, which expression gives the whole **second column**?
~~~python
g = np.array([[1, 2, 3],
              [4, 5, 6]])
~~~
- `g[1]`
- `g[1, 1]`
* `g[:, 1]`
- `g[1, :]`
> `g[:, 1]` means "all rows, column 1", giving `[2 5]`. `g[1]` and `g[1, :]` are the second **row**, and `g[1, 1]` is a single cell.
```

```quiz
? What does `a[1:4]` return for `a = np.array([5, 6, 7, 8, 9])`?
- `[5 6 7 8]`
- `[6 7 8 9]`
* `[6 7 8]`
- `[5 6 7]`
> The start index (1) is included and the stop index (4) is excluded, so indices 1, 2 and 3: `[6 7 8]`.
```

```quiz
? After running this code, what is `a`?
~~~python
a = np.array([1, 2, 3, 4])
b = a[:2]
b[0] = 100
~~~
- `[1 2 3 4]`, because `b` is its own array
* `[100   2   3   4]`, because the slice is a view
- `[100 2]`
- It raises an error
> A slice is a view onto the same numbers. Change `b` and `a` changes, too. Use `a[:2].copy()` to get an independent array.
```
