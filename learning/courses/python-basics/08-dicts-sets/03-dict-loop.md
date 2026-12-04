---
title: Looping over Dicts
type: code
runtime: any
check: stdout
xp: 15
---
You already know how to loop over a list. A `for` loop can walk through a dictionary too. The most useful way is `.items()`, which hands you **each key and its value together**:

```python
prices = {"torch": 2, "rope": 5}

for item, price in prices.items():
    print(f"{item}: {price}")
```

This prints:

```text
torch: 2
rope: 5
```

Notice the two loop variables, `item, price`. On every round, Python unpacks one pair into them. You can pick any names you like.

There are two shortcuts as well:

- `for key in prices:` loops over the **keys** only.
- `for value in prices.values():` loops over the **values** only, which is perfect for adding things up:

```python
total = 0
for price in prices.values():
    total += price
print(total)    # 7
```

Dicts remember the order in which pairs were added, so the loop visits them in that same order.

## Task

The market stall lists its prices. Loop over `prices` and print one line for each item in the form `sword costs 10 gold`. After the loop, print the total on its own line: `Total: 21 gold`.

Expected output:

```text
sword costs 10 gold
shield costs 8 gold
potion costs 3 gold
Total: 21 gold
```

```python starter
prices = {"sword": 10, "shield": 8, "potion": 3}

# Print one line per item, then the total
```

```python solution
prices = {"sword": 10, "shield": 8, "potion": 3}

total = 0
for item, price in prices.items():
    print(f"{item} costs {price} gold")
    total += price

print(f"Total: {total} gold")
```

```text expected
sword costs 10 gold
shield costs 8 gold
potion costs 3 gold
Total: 21 gold
```

## Hints
- Use `for item, price in prices.items():` and print an f-string inside the loop.
- Create `total = 0` before the loop and add each price to it inside the loop.
- Print the total after the loop, not inside it, otherwise it appears three times.
