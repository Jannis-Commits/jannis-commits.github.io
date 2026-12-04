---
title: Adding and Changing Keys
type: code
runtime: any
check: tests
xp: 10
---
Dictionaries are not carved in stone. You change them with the same square brackets you use for looking things up, but on the **left** side of an `=`:

```python
hero = {"name": "Mira", "level": 3}

hero["level"] = 4        # key exists: the value is replaced
hero["gold"] = 25        # key is new: a pair is added
del hero["name"]         # remove a pair completely

print(hero)
```

This prints `{'level': 4, 'gold': 25}`.

Python does not care whether the key already exists. If it does, the value is **overwritten**. If it does not, a **new pair** is created. Only `del` complains with a `KeyError` when the key is missing.

You can also check whether a key is there with `in`:

```python
print("gold" in hero)    # True
print("mana" in hero)    # False
```

Note that `in` looks at the **keys**, not at the values.

## Task

The hero just levelled up. Edit `hero` (do not recreate it) so that:

1. `"level"` becomes `4`
2. a new key `"gold"` is added with the value `50`
3. the key `"hp"` is removed (the hero rested and is no longer wounded)

```python starter
hero = {"name": "Mira", "level": 3, "hp": 12}

# Change the level, add gold, remove hp
```

```python solution
hero = {"name": "Mira", "level": 3, "hp": 12}

hero["level"] = 4
hero["gold"] = 50
del hero["hp"]
```

```python tests
def test_level_changed():
    assert hero.get("level") == 4, 'hero["level"] should now be 4'


def test_gold_added():
    assert hero.get("gold") == 50, 'Add a new key: hero["gold"] = 50'


def test_hp_removed():
    assert "hp" not in hero, 'Remove the "hp" pair with del hero["hp"]'


def test_name_kept():
    assert hero.get("name") == "Mira", "Keep the name as it is: only change what the task asks for"
```

## Hints
- Changing and adding use the same shape: `hero["key"] = value`.
- To delete a pair, write `del` in front of the lookup: `del hero["hp"]`.
- You should end up with exactly three keys: `name`, `level` and `gold`.
