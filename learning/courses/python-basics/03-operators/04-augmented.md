---
title: "+= and Friends"
type: code
runtime: any
check: stdout
xp: 10
---
Changing a variable based on its old value is so common that it has a shortcut. Instead of writing

```python
gold = gold + 50
```

you can write

```python
gold += 50
```

Both do the same thing: take the current value of `gold`, add 50, and store the result back in `gold`. These are the **augmented assignment** operators, and every arithmetic operator has one:

| Shortcut | Same as |
|---|---|
| `gold += 50` | `gold = gold + 50` |
| `gold -= 30` | `gold = gold - 30` |
| `gold *= 2` | `gold = gold * 2` |
| `gold //= 4` | `gold = gold // 4` |

You will use `+=` constantly later on, for example to count things or add up scores. Be careful with the order of the symbols: it is `+=`, never `=+`. The second one reads as "assign positive 50", which quietly throws the old value away.

## Task

Track the adventure's gold step by step. Starting with `100` gold, update `gold` using the shortcut operators in each step, and print it after each step:

1. Found treasure: add `50`
2. Bought a potion: subtract `30`
3. A merchant doubles your gold: multiply by `2`
4. You split the gold among `4` allies: floor-divide by `4`

```text
150
120
240
60
```

```python starter
gold = 100

# 1. Found treasure: add 50
print(gold)

# 2. Bought a potion: subtract 30
print(gold)

# 3. A merchant doubles your gold
print(gold)

# 4. Split among 4 allies
print(gold)
```

```python solution
gold = 100

gold += 50
print(gold)

gold -= 30
print(gold)

gold *= 2
print(gold)

gold //= 4
print(gold)
```

```text expected
150
120
240
60
```

## Hints
- Step 1 is `gold += 50`, placed **above** its `print(gold)`.
- Use `-=` to subtract, `*=` to multiply and `//=` for floor division.
- Each step changes the value that the next step starts from, so keep the order.
