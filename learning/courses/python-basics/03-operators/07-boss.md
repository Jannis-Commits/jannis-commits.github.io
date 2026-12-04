---
title: "Boss: Gold Calculator"
type: code
runtime: any
check: tests
xp: 40
boss: true
---
The party has returned from the dungeon, and somebody has to do the accounting. That somebody is you. This boss uses everything from the chapter: arithmetic, powers, augmented assignment, floor division, remainders and a comparison.

The starting numbers are in the starter. Follow the story step by step:

1. Buy `potions_bought` potions at `potion_price` each. Store the price in `cost`, then **subtract** it from `gold` using `-=`.
2. A bounty pays `2 ** 5` gold. Add it to `gold` using `+=`.
3. Split the gold equally among `party_size` members. Store each member's whole-coin `share` with `//`, and the coins left over in `leftover` with `%`.
4. Store in `can_afford_sword` whether a member's `share` is at least `sword_price` (a comparison).

## Task

Write the calculation, then print exactly these four lines (use `print("Gold:", gold)` style):

```text
Gold: 177
Share: 44
Leftover: 1
Can afford sword: True
```

```python starter
gold = 250
potion_price = 35
potions_bought = 3
party_size = 4
sword_price = 40

# 1. cost of the potions, then pay with -=
# 2. add the bounty of 2 ** 5 with +=
# 3. share and leftover
# 4. can_afford_sword

# Print the four result lines below
```

```python solution
gold = 250
potion_price = 35
potions_bought = 3
party_size = 4
sword_price = 40

cost = potion_price * potions_bought
gold -= cost

gold += 2 ** 5

share = gold // party_size
leftover = gold % party_size

can_afford_sword = share >= sword_price

print("Gold:", gold)
print("Share:", share)
print("Leftover:", leftover)
print("Can afford sword:", can_afford_sword)
```

```python tests
def _get(name):
    assert name in globals(), f"Create a variable called {name}"
    return globals()[name]


def test_cost():
    assert _get("cost") == 105, "cost should be potion_price * potions_bought = 105"


def test_gold():
    assert _get("gold") == 177, f"gold should end at 250 - 105 + 32 = 177, but it is {gold}"


def test_share():
    assert _get("share") == 44, "share should be gold // party_size = 44"


def test_leftover():
    assert _get("leftover") == 1, "leftover should be gold % party_size = 1"


def test_can_afford():
    assert _get("can_afford_sword") is True, "can_afford_sword should be share >= sword_price, which is True"


def test_output():
    lines = OUTPUT.strip().splitlines()
    want = ["Gold: 177", "Share: 44", "Leftover: 1", "Can afford sword: True"]
    assert lines == want, f"Expected these four lines: {want}, but your program printed: {lines}"
```

## Hints
- `gold -= cost` pays for the potions, and `gold += 2 ** 5` adds the bounty. `**` happens before `+=`.
- `//` gives the whole-coin share and `%` gives the leftover: `gold // party_size` and `gold % party_size`.
- A comparison like `share >= sword_price` is already a `True` or `False`, so store it directly in `can_afford_sword`.
