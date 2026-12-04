---
title: Ask a Name
type: code
runtime: any
check: stdout
xp: 15
---
`input()` reads a line. The echoed lines show up in the output.

## Task
Ask for a name with the prompt `Name: ` and greet it.

```python starter
name = input("Name: ")
```

```python solution
name = input("Name: ")
print("Hello, " + name + "!")
```

```text stdin
Ada
```

```text expected
Name: Ada
Hello, Ada!
```

## Hints
- Use `print()` with string concatenation.
  Or an f-string, which is nicer.
- `print(f"Hello, {name}!")`
