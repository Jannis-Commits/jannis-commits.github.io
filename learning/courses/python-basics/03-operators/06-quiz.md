---
title: Checkpoint
type: quiz
runtime: any
xp: 10
---
Four questions about the operators you have learned, before the gold calculator boss. Answer them all correctly to pass.

```quiz
? What is the value of `20 % 6`?
- `3`
- `3.33`
* `2`
- `14`
> `%` gives the remainder after division. 6 fits into 20 three times (18), and 2 is left over.
```

```quiz
? What is the value of `2 + 3 * 2 ** 2`?
- `50`
- `100`
* `14`
- `26`
> Powers come first (`2 ** 2` is 4), then multiplication (`3 * 4` is 12), and last the addition (`2 + 12`). Parentheses could change that order.
```

```quiz
? Which type does `8 / 2` produce?
- `int`, because 8 divides evenly by 2
* `float`, because `/` always returns a float
- `str`
- It depends on the numbers
> True division always returns a float, so `8 / 2` is `4.0`. If you want a whole number, use `8 // 2`, which gives `4`.
```

```quiz
? Which line **asks** whether `gold` is 5, instead of storing a value?
- `gold = 5`
* `gold == 5`
- `gold += 5`
- `gold =+ 5`
> `==` is a comparison and produces `True` or `False`. A single `=` assigns, and `+=` adds to the variable.
```
