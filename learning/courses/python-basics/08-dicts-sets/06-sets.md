---
title: Sets
type: code
runtime: any
check: tests
xp: 15
---
A **set** is a collection with one special rule: **every item appears only once**. It has no order and no duplicates. You write it with curly braces, but with plain values and no colons:

```python
guests = {"Ann", "Bob", "Ann"}
print(guests)    # {'Ann', 'Bob'} (the order may vary)
```

The most popular trick: turn a list into a set to throw away the duplicates.

```python
names = ["Ann", "Bob", "Ann", "Cid"]
unique = set(names)
print(len(unique))   # 3
```

Careful: `{}` makes an **empty dict**. For an empty set, write `set()`.

Sets are also great for asking "who is in both groups?". They have operators for that:

| Expression | Meaning |
|---|---|
| `a & b` | items in **both** sets |
| `a \| b` | items in **either** set |
| `a - b` | items in `a` but **not** in `b` |

Add an item with `.add(x)`, and test membership with `in` (which is very fast on sets). Because sets have no order, you cannot ask for `s[0]`.

## Task

The guild hosted two feasts. Work with these guest lists:

1. Make a set `everyone` with all **different** names from `monday` and `tuesday` combined.
2. Make a set `both` with the guests who came on **both** days.
3. Make a set `only_monday` with the guests who came on Monday but **not** on Tuesday.

```python starter
monday = ["Ann", "Bob", "Cid", "Ann"]
tuesday = ["Bob", "Cid", "Dan", "Eve", "Dan"]

# Turn the lists into sets first, then use |, & and -
everyone = None
both = None
only_monday = None
```

```python solution
monday = ["Ann", "Bob", "Cid", "Ann"]
tuesday = ["Bob", "Cid", "Dan", "Eve", "Dan"]

mon = set(monday)
tue = set(tuesday)

everyone = mon | tue
both = mon & tue
only_monday = mon - tue
```

```python tests
def test_everyone():
    assert isinstance(everyone, set), "everyone should be a set"
    assert everyone == {"Ann", "Bob", "Cid", "Dan", "Eve"}, f"everyone should hold all 5 different names, got {sorted(everyone)}"


def test_both():
    assert isinstance(both, set), "both should be a set"
    assert both == {"Bob", "Cid"}, f"both should be the guests from both days (Bob and Cid), got {sorted(both)}"


def test_only_monday():
    assert isinstance(only_monday, set), "only_monday should be a set"
    assert only_monday == {"Ann"}, f"only_monday should be just Ann, got {sorted(only_monday)}"
```

## Hints
- Convert first: `mon = set(monday)` and `tue = set(tuesday)`. Duplicates vanish automatically.
- `|` combines, `&` finds the overlap.
- `mon - tue` keeps what is in `mon` but not in `tue`.
