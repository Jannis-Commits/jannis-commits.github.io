---
title: Checkpoint
type: quiz
runtime: any
xp: 10
---
Time to check your decisions. Answer every question correctly to pass.

```quiz
? What is the difference between `=` and `==`?
- They are the same, both compare values
* `=` stores a value in a variable, `==` compares two values
- `=` compares, `==` stores
- `==` is only used with strings
> A single `=` is **assignment** (`gold = 5`). A double `==` is a **comparison** that gives `True` or `False`, and it is what you use in conditions.
```

```quiz
? An `if` / `elif` / `elif` / `else` chain tests `x > 20`, then `x > 10`, then `x > 5`. With `x = 15`, which block runs?
- The `if x > 20` block
* The `elif x > 10` block, and only that one
- Both `elif` blocks
- The `else` block
> Python takes the **first** true condition and skips the rest. `x > 20` is false, `x > 10` is true, so that block runs and the chain ends. `x > 5` is never checked.
```

```quiz
? Which of these values is **falsy**?
- `"False"`
- `-1`
* `""`
- `" "`
> The empty string is falsy. `"False"` and `" "` are non-empty strings, and any non-zero number such as `-1` is truthy.
```

```quiz
? The player types `42` into `input()`. What type does `input()` return?
- int
- float
* str
- bool
> `input()` always returns a string. Use `int(input(...))` when you need a number.
```
