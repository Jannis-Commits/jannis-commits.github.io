---
title: Dictionaries
type: code
runtime: any
check: tests
xp: 10
---
A list keeps things in order and finds them by **position**. But what if you want to look something up by a **name**? Adventurers do this all the time: "What is the hero's level?" "How much does a potion cost?"

For that, Python has the **dictionary**, or `dict`. It stores **key: value** pairs inside curly braces:

```python
hero = {"name": "Mira", "level": 3}
print(hero["name"])
```

This prints `Mira`. The text in the square brackets is the **key**, and Python hands you the **value** that belongs to it.

- Keys are usually strings (or numbers). Each key appears only once.
- Values can be anything: strings, numbers, lists, even other dicts.
- Pairs are separated by commas, and a colon sits between each key and its value.
- An empty dict is written `{}`.

Ask for a key that does not exist and Python complains with a `KeyError`, so spell your keys carefully.

## Task

Create a dictionary called `hero` with these three pairs:

- `"name"` is `"Mira"`
- `"level"` is `3`
- `"class"` is `"Mage"`

Then print the hero's name by looking it up in the dict, so the program shows `Mira`.

```python starter
hero = {}

# Print the hero's name here
```

```python solution
hero = {"name": "Mira", "level": 3, "class": "Mage"}

print(hero["name"])
```

```python tests
def test_hero_is_a_dict():
    assert isinstance(hero, dict), "hero should be a dictionary, written with curly braces { }"


def test_name():
    assert hero.get("name") == "Mira", 'hero["name"] should be "Mira"'


def test_level():
    assert hero.get("level") == 3, 'hero["level"] should be the number 3 (no quotes)'


def test_class():
    assert hero.get("class") == "Mage", 'hero["class"] should be "Mage"'


def test_prints_name():
    assert OUTPUT.strip() == "Mira", 'Print the name with print(hero["name"]). Expected exactly Mira, got ' + repr(OUTPUT.strip())
```

## Hints
- Each pair looks like `"key": value`. Separate the pairs with commas.
- The level is a number, so it has no quotes: `"level": 3`.
- To look up a value, put the key in square brackets after the dict: `hero["name"]`.
