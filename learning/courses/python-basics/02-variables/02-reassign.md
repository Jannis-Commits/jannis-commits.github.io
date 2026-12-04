---
title: Changing Values
type: code
runtime: any
check: stdout
xp: 10
---
The word *variable* means it can **vary**. You can assign a new value to the same name whenever you like, and the old value is simply forgotten:

```python
gold = 10
print(gold)   # 10
gold = 500
print(gold)   # 500
```

You can also copy the value of one variable into another. The right-hand side is worked out first, then stored under the name on the left:

```python
gold = 500
chest = gold
gold = 0
print(chest, gold)
```

This prints `500 0`. The line `chest = gold` copied the **value** `500` into `chest` at that moment. Changing `gold` afterwards does not reach back and change `chest`. Think of it as writing the number on a second sticky note.

## Task

The dragon's hoard has changed hands. Edit the program so that it prints:

```text
Before: 10
After: 500
Chest: 500
Gold: 0
```

1. Give `gold` the new value `500` before the "After" line.
2. Create a variable `chest` and copy `gold` into it.
3. Set `gold` to `0`.

```python starter
gold = 10
print("Before:", gold)

# 1. Give gold a new value: 500
print("After:", gold)

# 2. Copy gold into a new variable called chest
# 3. Then set gold to 0
print("Chest:", chest)
print("Gold:", gold)
```

```python solution
gold = 10
print("Before:", gold)

gold = 500
print("After:", gold)

chest = gold
gold = 0
print("Chest:", chest)
print("Gold:", gold)
```

```text expected
Before: 10
After: 500
Chest: 500
Gold: 0
```

## Hints
- To change a variable, just assign again: `gold = 500`. No new keyword is needed.
- `chest = gold` must come **before** you set `gold` to `0`, otherwise the chest copies an empty purse.
- Order matters. Read your code from top to bottom and say aloud what `gold` and `chest` hold at each line.
