---
title: "and, or, not"
type: code
runtime: any
check: stdout
xp: 15
---
Sometimes one condition is not enough. Three little words let you combine them:

- `a and b` is `True` only if **both** are true.
- `a or b` is `True` if **at least one** is true.
- `not a` flips the answer: true becomes false, false becomes true.

```python
level = 8
has_map = True

if level >= 5 and has_map:
    print("Enter the forest")
if level >= 20 or has_map:
    print("You will not get lost")
if not has_map:
    print("Buy a map")
```

With these values, the first two messages print and the third does not.

You can chain them, and brackets group them like in maths: `(a or b) and c`. Without brackets, `and` is stronger than `or`, so brackets are a friendly way to make your meaning clear.

Careful with the English-like style: `if level == 5 or 6` does **not** do what it says. Each side of `and` / `or` needs a full condition: `if level == 5 or level == 6`.

## Task

The hero has `level = 7`, `has_sword = True` and `has_shield = False`. Write three separate `if` statements that print:

1. `The cave opens` if the level is at least 5 **and** the hero has a sword.
2. `You are armed or armored` if the hero has a sword **or** a shield.
3. `Better buy a shield` if the hero does **not** have a shield.

```text
The cave opens
You are armed or armored
Better buy a shield
```

```python starter
level = 7
has_sword = True
has_shield = False

# 1. level >= 5 and has_sword

# 2. has_sword or has_shield

# 3. not has_shield
```

```python solution
level = 7
has_sword = True
has_shield = False

if level >= 5 and has_sword:
    print("The cave opens")

if has_sword or has_shield:
    print("You are armed or armored")

if not has_shield:
    print("Better buy a shield")
```

```text expected
The cave opens
You are armed or armored
Better buy a shield
```

## Hints
- A variable that already holds `True` or `False` can be used directly: `if has_sword:` needs no `== True`.
- The first condition combines a comparison and a variable: `level >= 5 and has_sword`.
- For the third one, put `not` in front of the variable: `if not has_shield:`.
