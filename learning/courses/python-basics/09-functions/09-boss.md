---
title: "Boss: Damage Calculator"
type: code
runtime: any
check: tests
xp: 45
boss: true
---
The arena master needs a **Damage Calculator** for tomorrow's tournament, and he wants it tidy: small functions, clear names and a docstring on each. This boss combines parameters, return values, defaults, returning several values and docstrings.

The battle rules:

- A hit deals `attack - defense` damage, but always at least **1**, since even a weak hit leaves a scratch.
- A **critical** hit doubles the damage.
- HP never drops below **0**.

## Task

Write these three functions. **Each one needs a docstring**.

1. `calculate_damage(attack, defense, critical=False)` returns the damage of one hit. Apply the minimum of 1 first, then double it for a critical hit.
2. `apply_damage(hp, damage)` returns the remaining HP, never below `0`.
3. `attack_enemy(enemy_hp, attack, defense, critical=False)` uses the two functions above and returns **two values**: the damage dealt and the enemy's new HP, in that order.

Some examples:

```text
calculate_damage(10, 4)                 -> 6
calculate_damage(3, 8)                  -> 1
calculate_damage(10, 4, critical=True)  -> 12
apply_damage(20, 25)                    -> 0
attack_enemy(30, 10, 4)                 -> (6, 24)
```

```python starter
def calculate_damage(attack, defense, critical=False):
    pass


def apply_damage(hp, damage):
    pass


def attack_enemy(enemy_hp, attack, defense, critical=False):
    pass
```

```python solution
def calculate_damage(attack, defense, critical=False):
    """Return the damage of one hit: at least 1, doubled on a critical hit."""
    damage = max(attack - defense, 1)
    if critical:
        damage = damage * 2
    return damage


def apply_damage(hp, damage):
    """Return the HP left after taking damage, never below 0."""
    return max(hp - damage, 0)


def attack_enemy(enemy_hp, attack, defense, critical=False):
    """Return (damage dealt, enemy's new HP) for one attack."""
    damage = calculate_damage(attack, defense, critical)
    return damage, apply_damage(enemy_hp, damage)
```

```python tests
def test_damage_normal():
    assert calculate_damage(10, 4) == 6, "calculate_damage(10, 4) should return 6"


def test_damage_minimum_one():
    assert calculate_damage(3, 8) == 1, "calculate_damage(3, 8) should return 1: a hit always does at least 1 damage"
    assert calculate_damage(5, 5) == 1, "calculate_damage(5, 5) should return 1, not 0"


def test_damage_critical():
    assert calculate_damage(10, 4, critical=True) == 12, "calculate_damage(10, 4, critical=True) should return 12"
    assert calculate_damage(3, 8, True) == 2, "A critical hit doubles even the minimum damage: calculate_damage(3, 8, True) should return 2"


def test_damage_default_is_no_crit():
    assert calculate_damage(7, 2) == 5, "critical should default to False"


def test_apply_damage():
    assert apply_damage(20, 5) == 15, "apply_damage(20, 5) should return 15"
    assert apply_damage(20, 25) == 0, "apply_damage(20, 25) should return 0, HP never goes below 0"
    assert apply_damage(0, 3) == 0, "apply_damage(0, 3) should return 0"


def test_attack_enemy():
    assert attack_enemy(30, 10, 4) == (6, 24), "attack_enemy(30, 10, 4) should return (6, 24)"
    assert attack_enemy(30, 10, 4, True) == (12, 18), "attack_enemy(30, 10, 4, True) should return (12, 18)"


def test_attack_enemy_overkill():
    assert attack_enemy(5, 20, 0) == (20, 0), "attack_enemy(5, 20, 0) should return (20, 0): the damage is 20, but HP stops at 0"


def test_attack_enemy_unpacks():
    dmg, hp = attack_enemy(50, 9, 3)
    assert (dmg, hp) == (6, 44), "attack_enemy(50, 9, 3) should unpack into damage 6 and HP 44"


def test_docstrings():
    for func in (calculate_damage, apply_damage, attack_enemy):
        doc = func.__doc__
        assert doc and doc.strip(), f"{func.__name__} needs a docstring: a string in triple quotes as the first line of its body"
```

## Hints
- `calculate_damage`: `max(attack - defense, 1)` handles the minimum. Then `if critical:` double it, and return the result.
- `apply_damage` is a one-liner: `max(hp - damage, 0)`.
- `attack_enemy` calls the other two. Get the damage first, then return `damage, apply_damage(enemy_hp, damage)`.
- A docstring is a string that is the very first thing inside the function: `"""Return ..."""`.
