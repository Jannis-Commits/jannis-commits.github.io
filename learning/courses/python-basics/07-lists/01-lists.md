---
title: Making Lists
type: code
runtime: any
check: tests
xp: 10
---
A hero rarely carries just one item. A **list** stores many values in one variable, in order. You write it with square brackets, with items separated by commas:

```python
party = ["Mage", "Knight", "Rogue"]
print(party)
```

This prints `['Mage', 'Knight', 'Rogue']`. Python shows lists with square brackets and quotes around the strings.

Some useful facts:

- A list can hold **any** values, and even mixed types: `["sword", 3, True]`.
- An **empty list** is just `[]`. It is a fine starting point for a list you fill later.
- The order is kept. `["a", "b"]` is not the same list as `["b", "a"]`.
- Lists can be as long as you like, and they can hold duplicates.

Giving a list a plural name (`party`, `items`, `scores`) makes code easier to read, because each single entry is then one hero, one item, one score.

## Task

Create two lists:

1. `party` with the three names `"Mage"`, `"Knight"` and `"Rogue"`, in this order.
2. `loot` with a mixed list: the string `"gold coin"`, the number `25` and the boolean `True`, in this order.

Then print `party` and `loot`.

```python starter
party = []
loot = []

print(party)
print(loot)
```

```python solution
party = ["Mage", "Knight", "Rogue"]
loot = ["gold coin", 25, True]

print(party)
print(loot)
```

```python tests
def test_party():
    assert isinstance(party, list), "party must be a list, written with square brackets"
    assert party == ["Mage", "Knight", "Rogue"], f'party should be ["Mage", "Knight", "Rogue"], but it is {party}'


def test_loot():
    assert isinstance(loot, list), "loot must be a list, written with square brackets"
    assert loot == ["gold coin", 25, True], f'loot should be ["gold coin", 25, True], but it is {loot}'


def test_printed():
    assert "['Mage', 'Knight', 'Rogue']" in OUTPUT, "Print the party list"
    assert "['gold coin', 25, True]" in OUTPUT, "Print the loot list"
```

## Hints
- A list looks like `["one", "two", "three"]`: square brackets, items separated by commas.
- Strings need quotes, but the number `25` and the boolean `True` do not.
- Keep the order exactly as given in the task.
