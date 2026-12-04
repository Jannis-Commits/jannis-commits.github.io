---
title: "Boss: Inventory Manager"
type: code
runtime: any
check: tests
xp: 50
boss: true
---
The guild treasurer is drowning in paperwork. Your final task of this chapter: manage the adventurer's inventory with lists. You will use everything you learned here: appending, removing, looping, `sum()`, `max()` and a list comprehension.

You get two **parallel lists**: `inventory` holds the item names and `prices` holds the price of the item at the same position.

## Task

Start from these lists and carry out the steps in order:

1. **Add** the item `"map"` to `inventory` and its price `8` to `prices`.
2. **Remove** `"torch"` from `inventory` and its price `2` from `prices`.
3. **Print** the header `Inventory:` and then one line per item in the format `- <item>`.
4. Store the **sum** of all prices in `total` and the **highest** price in `priciest`. Print `Total value: <total>` and `Priciest: <priciest>`.
5. Build a list `shout` with every item name in **UPPER CASE**, using a list comprehension.

After step 5 the program should have printed these lines:

```text
Inventory:
- rope
- potion
- map
Total value: 28
Priciest: 15
```

```python starter
# Boss: Inventory Manager
inventory = ["rope", "torch", "potion"]
prices = [5, 2, 15]

# 1. add "map" and its price 8

# 2. remove "torch" and its price 2

# 3. print the header and one line per item

# 4. total, priciest, and print them

# 5. shout = the item names in upper case
```

```python solution
# Boss: Inventory Manager
inventory = ["rope", "torch", "potion"]
prices = [5, 2, 15]

inventory.append("map")
prices.append(8)

inventory.remove("torch")
prices.remove(2)

print("Inventory:")
for item in inventory:
    print(f"- {item}")

total = sum(prices)
priciest = max(prices)
print(f"Total value: {total}")
print(f"Priciest: {priciest}")

shout = [item.upper() for item in inventory]
```

```python tests
def test_inventory_updated():
    assert inventory == ["rope", "potion", "map"], f'inventory should end as ["rope", "potion", "map"], but it is {inventory}'


def test_prices_updated():
    assert prices == [5, 15, 8], f"prices should end as [5, 15, 8], but it is {prices}"


def test_total_and_priciest():
    assert total == 28, f"total should be 28, but it is {total}"
    assert priciest == 15, f"priciest should be 15, but it is {priciest}"


def test_shout():
    assert shout == ["ROPE", "POTION", "MAP"], f'shout should be ["ROPE", "POTION", "MAP"], but it is {shout}'


def test_printed_list():
    lines = OUTPUT.strip().splitlines()
    assert lines[:4] == ["Inventory:", "- rope", "- potion", "- map"], "Print the header Inventory: and then one '- item' line per item, in order"


def test_printed_summary():
    lines = OUTPUT.strip().splitlines()
    assert lines[4:] == ["Total value: 28", "Priciest: 15"], "After the item lines print 'Total value: 28' and 'Priciest: 15'"
```

## Hints
- Use `append` for step 1 and `remove` for step 2, on both lists. The item and its price stay in the same position as long as you treat both lists the same way.
- For step 3, print the header first, then use `for item in inventory:` with `print(f"- {item}")`.
- Step 5 is `[item.upper() for item in inventory]`. You do not need to print it.
