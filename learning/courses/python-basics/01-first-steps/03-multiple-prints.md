---
title: Many Lines
type: code
runtime: any
check: stdout
xp: 10
---
One `print()` is nice, but a real program usually tells a longer story. Python runs your code **from top to bottom**, one line after another, and every `print()` starts a new line of output:

```python
print("Torches lit")
print("Gate opened")
print("Dragon asleep")
```

This prints three lines, in exactly that order. Change the order of the lines in your code and the output changes with it. Computers do what you say, in the order you say it.

Do you want an empty line in the output? Use `print()` with nothing inside the brackets:

```python
print("Chapter one")
print()
print("Chapter two")
```

You can also give `print()` several things at once, separated by commas. Python puts a single space between them:

```python
print("Level", 3)
```

This shows `Level 3`.

## Task

The guild quartermaster needs an equipment list. Print these three lines, one `print()` for each:

```text
Sword
Shield
Healing potion
```

```python starter
# The quartermaster's list
```

```python solution
# The quartermaster's list
print("Sword")
print("Shield")
print("Healing potion")
```

```text expected
Sword
Shield
Healing potion
```

## Hints
- You need three separate `print()` calls, one under the other.
- Each line of output is its own piece of text in quotes, so `"Healing potion"` is a single string.
- The order of the lines in your code is the order of the output.
