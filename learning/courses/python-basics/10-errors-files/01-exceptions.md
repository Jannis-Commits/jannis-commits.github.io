---
title: Exceptions
type: reading
runtime: any
xp: 5
---
In chapter 1 you met error messages. Now you will meet them again, with a new name. When something goes wrong **while the program is running**, Python raises an **exception**. If nobody deals with it, the program stops and prints a traceback.

Here are the usual suspects:

```python
print(10 / 0)            # ZeroDivisionError: division by zero
int("dragon")            # ValueError: invalid literal for int() with base 10: 'dragon'
{"a": 1}["b"]            # KeyError: 'b'
[1, 2, 3][5]             # IndexError: list index out of range
"5" + 5                  # TypeError: can only concatenate str (not "int") to str
open("missing.txt")      # FileNotFoundError: No such file or directory
```

Each exception has a **type** (the name before the colon) and a **message** with the details. The type matters a lot, because soon you will tell Python "if *this kind* of thing goes wrong, do *that*".

## Reading a traceback

A traceback lists the lines that were running, from the outermost call down to the line that failed. The **last line** is the most important one: it names the exception and says what happened. The line number just above it shows where.

```text
Traceback (most recent call last):
  File "main.py", line 3, in <module>
    print(10 / 0)
ZeroDivisionError: division by zero
```

## Crash or recover?

Not every exception is a bug in your code. If a player types `abc` where a number was expected, or a save file is missing, that is a normal part of life for a program. Good programs expect such trouble and **recover** gracefully instead of crashing.

In the next lessons you will learn to catch exceptions with `try` / `except`, and to raise your own when something is wrong.
