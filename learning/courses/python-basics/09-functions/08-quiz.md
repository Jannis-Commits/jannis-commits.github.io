---
title: Checkpoint
type: quiz
runtime: any
xp: 10
---
Four questions about functions. Answer them all correctly to pass.

```quiz
? What does Python do when it reaches `def greet():` in your code?
- It runs the body of `greet` right away
- It prints `greet`
* It remembers the function so it can run later, when it is called
- It raises an error unless the function has a parameter
> A `def` only **defines** the function. The body runs each time you call it with `greet()`.
```

```quiz
? What is the value of `x` after `x = print("hi")`?
- `"hi"`
- `0`
* `None`
- An error is raised
> `print()` shows text but returns `None`. If you want to get a value back out of a function, use `return`.
```

```quiz
? A function body has `return n + 1` on one line, followed by `print("done")` on the next line. What happens to the `print("done")` line when the function is called?
- It runs first, then the value is returned
- It runs after the value is returned
* It never runs
- It causes a `SyntaxError`
> `return` ends the function on the spot, so any line after it in the same block is skipped.
```

```quiz
? A function defined as `def pay(price, tip=1):` is called as `pay(10)`. What are `price` and `tip` inside?
- `price` is `1`, `tip` is `10`
- `price` is `10`, `tip` is missing
* `price` is `10`, `tip` is `1`
- This call raises a `TypeError`
> Arguments you leave out fall back to their defaults, so `tip` is `1`.
```
