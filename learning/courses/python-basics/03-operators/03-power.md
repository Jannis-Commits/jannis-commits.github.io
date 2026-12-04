---
title: Powers and Order
type: code
runtime: any
check: tests
xp: 15
---
To raise a number to a power, Python uses two stars: `**`.

```python
print(2 ** 3)    # 2 * 2 * 2 = 8
print(10 ** 2)   # 100
```

When an expression has several operators, Python does not simply read left to right. It follows the same **order of operations** you know from maths class, from strongest to weakest:

1. Parentheses `( )`
2. Powers `**`
3. Multiplication and division `*`, `/`, `//`, `%`
4. Addition and subtraction `+`, `-`

So `2 + 3 * 4` is `14`, because `3 * 4` happens first. If you want the addition first, use parentheses:

```python
print(2 + 3 * 4)     # 14
print((2 + 3) * 4)   # 20
```

When operators have the same rank, Python works left to right. And when in doubt, add parentheses: they cost nothing and make your intention clear for the next reader.

## Task

Three spells are misbehaving. Fix or write each of these variables:

- `squad_power` should be `20`. It currently gives 14, so add **parentheses** to the starter line.
- `fireball` is `3` to the power of `4`.
- `loot` is `100 - 2 * 3 ** 2`. Work out which part Python does first, then write the expression.

```python starter
squad_power = 2 + 3 * 4
# fireball: 3 to the power of 4
# loot: 100 - 2 * 3 ** 2
```

```python solution
squad_power = (2 + 3) * 4
fireball = 3 ** 4
loot = 100 - 2 * 3 ** 2
```

```python tests
def _get(name):
    assert name in globals(), f"Create a variable called {name}"
    return globals()[name]


def test_squad_power():
    assert _get("squad_power") == 20, f"squad_power is {squad_power}, but it should be 20. Add parentheses so that 2 + 3 happens first"


def test_fireball():
    assert _get("fireball") == 81, "fireball should be 3 ** 4 = 81"


def test_loot():
    assert _get("loot") == 82, "loot should be 100 - 2 * 3 ** 2 = 100 - 2 * 9 = 82"
```

## Hints
- Put `(2 + 3)` in brackets so the addition happens before the multiplication.
- The power operator is `**`, so `3 ** 4` is 81.
- In `loot`, Python does `3 ** 2` first, then `2 * 9`, then the subtraction. You can type the expression exactly as written.
