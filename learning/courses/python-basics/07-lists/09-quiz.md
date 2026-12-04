---
title: Checkpoint
type: quiz
runtime: any
xp: 10
---
Lists and tuples under the microscope. Answer every question correctly to pass.

```quiz
? Given `items = ["a", "b", "c", "d"]`, what is `items[-1]`?
- `"a"`
- `"c"`
* `"d"`
- An `IndexError`
> A negative index counts from the end: `-1` is the last item, `-2` the second to last, and so on.
```

```quiz
? What does `items.append("e")` return, and what does it do?
- It returns the new list and leaves `items` unchanged
* It returns `None` and adds `"e"` to `items` itself
- It returns `"e"` and removes it from the list
- It returns the length of the list
> `append` changes the list in place and returns `None`. That is why `items = items.append("e")` is a bug: it replaces your list with `None`.
```

```quiz
? What is the difference between a list and a tuple?
- Lists can only hold numbers
- Tuples are always shorter
* A tuple cannot be changed after it is created, a list can
- Tuples are written with square brackets
> Both keep items in order, but tuples are immutable. They are written with round brackets, `(1, 2)`, and are good for fixed bundles of values.
```

```quiz
? What does `[n + 1 for n in [1, 2, 3] if n > 1]` produce?
- `[2, 3, 4]`
* `[3, 4]`
- `[2, 3]`
- `[1, 2, 3]`
> The `if` keeps only 2 and 3. The expression `n + 1` is then applied to them, giving `[3, 4]`.
```
