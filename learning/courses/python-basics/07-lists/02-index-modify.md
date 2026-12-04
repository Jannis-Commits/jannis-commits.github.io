---
title: Index and Modify
type: code
runtime: any
check: tests
xp: 15
---
Each item in a list has a position number, called its **index**. Just like with strings, counting starts at **0**:

```python
party = ["Mage", "Knight", "Rogue"]
print(party[0])
print(party[2])
```

This prints `Mage` and `Rogue`. A **negative** index counts from the end: `party[-1]` is the last item, `party[-2]` the one before it. That is a very handy way to grab the last element without knowing the length.

If you ask for a position that does not exist, Python raises an `IndexError: list index out of range`. A list with 3 items has the indexes 0, 1 and 2, but not 3.

Here is the big difference from strings: lists are **mutable**, which means you can change them in place. Assign to an index to replace an item:

```python
party[1] = "Paladin"
print(party)
```

Now the list is `['Mage', 'Paladin', 'Rogue']`. The old `"Knight"` is gone. Strings can not do this, and a bit later you will meet tuples, which are the list's unchangeable cousin.

## Task

The party is `["Mage", "Knight", "Rogue", "Cook"]`. Do three things:

1. Print the **first** member.
2. Print the **last** member using a negative index.
3. Replace the last member `"Cook"` with `"Healer"` by assigning to that index, then print the whole list.

```python starter
party = ["Mage", "Knight", "Rogue", "Cook"]

# 1. print the first member

# 2. print the last member with a negative index

# 3. replace the cook with a healer, then print party
```

```python solution
party = ["Mage", "Knight", "Rogue", "Cook"]

print(party[0])
print(party[-1])

party[-1] = "Healer"
print(party)
```

```python tests
def test_party_changed():
    assert party == ["Mage", "Knight", "Rogue", "Healer"], f'party should end with "Healer", but it is {party}'


def test_output():
    lines = OUTPUT.strip().splitlines()
    assert len(lines) == 3, f"Print three lines (first, last, whole list), you printed {len(lines)}"
    assert lines[0] == "Mage", "The first line should be the first member: Mage"
    assert lines[1] == "Cook", "The second line should be the last member BEFORE the change: Cook"
    assert lines[2] == "['Mage', 'Knight', 'Rogue', 'Healer']", "The third line should be the whole changed list"
```

## Hints
- The first member is `party[0]`, the last one is `party[-1]`.
- Print the last member **before** you replace it, otherwise you would print `Healer` instead of `Cook`.
- Replacing works like a variable assignment: `party[-1] = "Healer"`.
