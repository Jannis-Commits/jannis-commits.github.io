---
title: Default Arguments
type: code
runtime: any
check: tests
xp: 15
---
Sometimes an argument has a sensible standard value, and callers should not have to repeat it every time. Give the parameter a **default value** with `=`:

```python
def greet(name, title="Adventurer"):
    return f"Hail, {title} {name}!"

print(greet("Mira"))             # Hail, Adventurer Mira!
print(greet("Mira", "Archmage")) # Hail, Archmage Mira!
```

If the caller leaves the argument out, the default is used. Parameters with defaults must come **after** the ones without.

You can also pass arguments **by name**, which are called **keyword arguments**. They make calls easier to read and let you skip over other defaults:

```python
print(greet("Mira", title="Queen"))
print(greet(title="Queen", name="Mira"))   # order does not matter with names
```

## Task

Write `heal(hp, amount=10, max_hp=100)`. It returns the hero's new HP after healing: `hp + amount`, but never more than `max_hp`.

Some examples:

```text
heal(50)               -> 60
heal(95)               -> 100   (capped at max_hp)
heal(50, 20)           -> 70
heal(50, max_hp=55)    -> 55
```

```python starter
def heal(hp, amount=10, max_hp=100):
    pass
```

```python solution
def heal(hp, amount=10, max_hp=100):
    return min(hp + amount, max_hp)
```

```python tests
def test_default_amount():
    assert heal(50) == 60, "heal(50) should return 60 (the default amount is 10)"


def test_cap_at_default_max():
    assert heal(95) == 100, "heal(95) should return 100, HP can never go above max_hp"


def test_custom_amount():
    assert heal(50, 20) == 70, "heal(50, 20) should return 70"


def test_custom_max_hp_by_keyword():
    assert heal(50, max_hp=55) == 55, "heal(50, max_hp=55) should return 55"


def test_both_custom():
    assert heal(10, 5, 12) == 12, "heal(10, 5, 12) should return 12"
    assert heal(10, amount=1, max_hp=12) == 11, "heal(10, amount=1, max_hp=12) should return 11"


def test_already_full():
    assert heal(100) == 100, "heal(100) should return 100"
```

## Hints
- Keep the parameter line exactly as given. The defaults are already there.
- The healed value is `hp + amount`. How do you stop it from passing `max_hp`?
- `min(a, b)` returns the smaller of two numbers: `return min(hp + amount, max_hp)`.
