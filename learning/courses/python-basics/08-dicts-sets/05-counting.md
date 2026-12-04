---
title: Counting with Dicts
type: code
runtime: any
check: tests
xp: 15
---
Dictionaries are brilliant at **counting**. The recipe: use the thing you are counting as the key, and the number of times you saw it as the value.

The tricky bit is the first time you meet something, because the key does not exist yet. This is where `get()` with a default shines:

```python
colors = ["red", "blue", "red"]
counts = {}

for color in colors:
    counts[color] = counts.get(color, 0) + 1

print(counts)    # {'red': 2, 'blue': 1}
```

Read the key line from the right: *take the current count of this color (or `0` if we have never seen it), add one, and store it back.* Walk through the loop by hand once and the trick will click.

You will reuse this pattern a lot: counting words in a text, votes in an election, monsters defeated per type.

## Task

The dragon's hoard has been tipped out on the floor. Count how often each kind of loot appears in the list `loot` and store the result in a dict called `counts`. For this loot it should end up as:

```text
{'gold': 3, 'gem': 2, 'coin': 1}
```

```python starter
loot = ["gold", "gem", "gold", "coin", "gold", "gem"]

counts = {}
for item in loot:
    pass  # update counts for this item
```

```python solution
loot = ["gold", "gem", "gold", "coin", "gold", "gem"]

counts = {}
for item in loot:
    counts[item] = counts.get(item, 0) + 1
```

```python tests
def test_counts_is_a_dict():
    assert isinstance(counts, dict), "counts should be a dict"


def test_gold():
    assert counts.get("gold") == 3, 'counts["gold"] should be 3'


def test_gem():
    assert counts.get("gem") == 2, 'counts["gem"] should be 2'


def test_coin():
    assert counts.get("coin") == 1, 'counts["coin"] should be 1'


def test_nothing_else():
    assert len(counts) == 3, f"counts should have exactly 3 keys, but has {len(counts)}"
```

## Hints
- Inside the loop you need one line that updates `counts[item]`.
- `counts.get(item, 0)` gives the current count, or `0` if the item is new.
- Add 1 and store it back: `counts[item] = counts.get(item, 0) + 1`.
