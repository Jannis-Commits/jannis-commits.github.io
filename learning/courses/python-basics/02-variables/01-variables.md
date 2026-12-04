---
title: Naming Things
type: code
runtime: any
check: tests
xp: 10
---
A hero who forgets their own name is in trouble. Programs need a memory too, and the way to give them one is a **variable**: a name that points to a value.

```python
hero = "Mira"
lives = 3
print(hero, lives)
```

The single `=` is called **assignment**. Read it as "let the name on the left hold the value on the right", not as "equals" in the maths sense. Python reads the line, remembers the value, and from then on you can use the name wherever you would use the value itself. The code above prints `Mira 3`.

Some things to know:

- You create a variable simply by assigning to it. There is no special keyword.
- A variable must exist **before** you use it. `print(dragon)` on a name that was never assigned gives a `NameError`, just like the typo from chapter 1.
- Choose names that say what is inside: `gold` is far better than `x`.

## Task

The guild registry needs your details. Create three variables:

- `hero_name` holding the text `"Mira"`
- `level` holding the number `1`
- `gold` holding the number `25`

The `print()` at the bottom is already there. When your variables exist, it should show `Mira 1 25`.

```python starter
# Create your three variables here

print(hero_name, level, gold)
```

```python solution
hero_name = "Mira"
level = 1
gold = 25

print(hero_name, level, gold)
```

```python tests
def _get(name):
    assert name in globals(), f"Create a variable called {name}"
    return globals()[name]


def test_hero_name():
    assert _get("hero_name") == "Mira", 'hero_name should hold the text "Mira" (with quotes)'


def test_level():
    assert _get("level") == 1, "level should hold the number 1 (no quotes)"


def test_gold():
    assert _get("gold") == 25, "gold should hold the number 25 (no quotes)"


def test_output():
    assert OUTPUT.strip() == "Mira 1 25", f'The print() should show "Mira 1 25", but it showed "{OUTPUT.strip()}"'
```

## Hints
- A variable is created by a line like `lives = 3`: the name, an `=`, then the value.
- Text needs quotes, numbers do not: `hero_name = "Mira"` but `level = 1`.
- Put the three assignments **above** the `print()`, because Python runs from top to bottom.
