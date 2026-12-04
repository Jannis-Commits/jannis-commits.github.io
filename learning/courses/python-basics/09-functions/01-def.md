---
title: Defining Functions
type: code
runtime: any
check: stdout
xp: 10
---
You have been **using** functions since your very first lesson: `print()`, `len()`, `sorted()`. Now it is time to **write your own**.

A function is a named block of code. You define it once, then call it whenever you need it, like a spell you only have to learn once:

```python
def cheer():
    print("Hip hip hooray!")

cheer()
cheer()
```

This prints the cheer twice. Look at the pieces:

- `def` tells Python "I am defining a function".
- `cheer` is the **name**. The round brackets `()` come right after it, and then a colon `:`.
- The lines **indented** under the `def` (four spaces) are the function's **body**. The indentation is what tells Python where the function ends.
- Defining a function does **not** run it. Only a **call**, `cheer()`, runs the body.

Why bother? When you need the same code in five places, a function lets you write it once. Fix a bug in one place and it is fixed everywhere.

## Task

Define a function called `greet` that prints `Welcome to the guild!`. Then call it **three times**, so the line is printed three times.

```python starter
def greet():
    pass

# Call greet() three times below
```

```python solution
def greet():
    print("Welcome to the guild!")

greet()
greet()
greet()
```

```text expected
Welcome to the guild!
Welcome to the guild!
Welcome to the guild!
```

## Hints
- Replace `pass` with a `print()` call, indented by four spaces.
- A function only runs when it is called. Write `greet()` on its own line, three times.
- The calls must **not** be indented, otherwise they would be part of the function body.
