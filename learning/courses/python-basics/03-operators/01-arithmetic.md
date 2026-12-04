---
title: Arithmetic
type: code
runtime: any
check: tests
xp: 10
---
Python makes a fine pocket calculator. The basic operators work just like you would expect:

| Operator | Meaning | Example | Result |
|---|---|---|---|
| `+` | add | `7 + 3` | `10` |
| `-` | subtract | `7 - 3` | `4` |
| `*` | multiply | `7 * 3` | `21` |

Notice that multiplication is `*`, not `x`. You can use numbers and variables side by side, and store the result in a new variable:

```python
price = 12
amount = 4
cost = price * amount
print(cost)   # 48
```

Python works out the **right side first**, then stores the answer on the left. Mixing an `int` with a `float` gives a `float`, so `2 + 0.5` is `2.5`. Two ints stay an int.

## Task

You are shopping at the guild market. The prices are already in the starter. Calculate:

- `potion_cost`: the price of `potions` healing potions (`potion_price * potions`)
- `total`: the sword, the shield and the potions added together
- `change`: what is left of your `purse` after paying the `total`

```python starter
sword_price = 120
shield_price = 80
potion_price = 15
potions = 4
purse = 300

# potion_cost = ...
# total = ...
# change = ...

print("Total:", total)
print("Change:", change)
```

```python solution
sword_price = 120
shield_price = 80
potion_price = 15
potions = 4
purse = 300

potion_cost = potion_price * potions
total = sword_price + shield_price + potion_cost
change = purse - total

print("Total:", total)
print("Change:", change)
```

```python tests
def _get(name):
    assert name in globals(), f"Create a variable called {name}"
    return globals()[name]


def test_potion_cost():
    assert _get("potion_cost") == 60, "potion_cost should be potion_price * potions = 60"


def test_total():
    assert _get("total") == 260, "total should be 120 + 80 + 60 = 260. Use the variables, not typed numbers"


def test_change():
    assert _get("change") == 40, "change should be purse - total = 40"


def test_output():
    assert OUTPUT.strip().splitlines() == ["Total: 260", "Change: 40"], "The program should print 'Total: 260' and 'Change: 40'"
```

## Hints
- Multiply with `*`: `potion_cost = potion_price * potions`.
- `total` adds three things: `sword_price`, `shield_price` and `potion_cost`.
- Work in order. You need `potion_cost` before `total`, and `total` before `change`.
