---
title: Hello, World
type: code
runtime: any
check: stdout
xp: 10
---
Every programmer starts here. The spell that makes Python speak is called `print()`:

```python
print("Hello, adventurer!")
```

`print` is a **function**: a named action. The round brackets `( )` are where you hand it the thing to work on. Here we give it a piece of text, which programmers call a **string**. A string always sits between quotes, either `"double"` or `'single'`, and Python prints exactly what is inside, without the quotes.

Two small rules to remember:

- Python is **case sensitive**. `print` works, but `Print` and `PRINT` do not.
- Spelling matters. Every character in your text is printed, including capital letters, commas and punctuation.

## Task

Make the program print exactly this line:

```text
Hello, World!
```

```python starter
print("")
```

```python solution
print("Hello, World!")
```

```text expected
Hello, World!
```

## Hints
- Put your text between the quotes, so that nothing is left between them.
- Check the comma after `Hello` and the exclamation mark at the end.
- The capital letters in `Hello` and `World` matter too.
