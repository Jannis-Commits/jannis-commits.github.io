---
title: Raising Errors
type: code
runtime: any
check: tests
xp: 15
---
So far Python raised the exceptions for you. But your **own** functions can sound the alarm too. If somebody calls a function with nonsense, it is better to fail loudly than to quietly produce nonsense. You do that with `raise`:

```python
def set_age(age):
    if age < 0:
        raise ValueError("age cannot be negative")
    return age
```

`raise` takes an exception type and, usually, a message that explains the problem. Once Python reaches a `raise`, the function stops right there, just like with `return`, and the exception travels up to whoever called it. That caller can catch it with `try` / `except`:

```python
try:
    set_age(-5)
except ValueError as err:
    print("Rejected:", err)    # Rejected: age cannot be negative
```

Pick the exception type that fits the problem. `ValueError` means "the value is wrong"; `TypeError` means "the wrong kind of thing". Good messages say **what** was wrong, so that the person reading the traceback knows what to fix.

## Task

Write `make_hero(name, hp)`. It returns a dict `{"name": name, "hp": hp}`, but only for valid input:

- If `name` is an empty string `""`, raise a `ValueError`.
- If `hp` is `0` or less, raise a `ValueError`.
- Give each error a helpful message.

```python starter
def make_hero(name, hp):
    return {"name": name, "hp": hp}
```

```python solution
def make_hero(name, hp):
    if name == "":
        raise ValueError("a hero needs a name")
    if hp <= 0:
        raise ValueError("hp must be above 0")
    return {"name": name, "hp": hp}
```

```python tests
def _raises_value_error(*args):
    try:
        make_hero(*args)
    except ValueError as err:
        return str(err)
    except Exception as err:
        raise AssertionError(f"make_hero{args} raised {type(err).__name__}, but it should raise a ValueError")
    return None


def test_valid_hero():
    assert make_hero("Mira", 30) == {"name": "Mira", "hp": 30}, 'make_hero("Mira", 30) should return {"name": "Mira", "hp": 30}'


def test_empty_name():
    msg = _raises_value_error("", 30)
    assert msg is not None, 'make_hero("", 30) should raise a ValueError'
    assert msg.strip() != "", "Give the ValueError a message, for example ValueError(\"a hero needs a name\")"


def test_zero_hp():
    msg = _raises_value_error("Mira", 0)
    assert msg is not None, 'make_hero("Mira", 0) should raise a ValueError'


def test_negative_hp():
    msg = _raises_value_error("Mira", -5)
    assert msg is not None, 'make_hero("Mira", -5) should raise a ValueError'
    assert msg.strip() != "", "Give the ValueError a message that explains the problem"


def test_smallest_valid_hp():
    assert make_hero("Pip", 1) == {"name": "Pip", "hp": 1}, "make_hero('Pip', 1) is fine: 1 HP is above 0"
```

## Hints
- Check the bad cases first with `if`, then `raise ValueError("...")` inside it.
- `raise` stops the function, so the final `return` is only reached by valid heroes.
- Two separate `if` checks are fine, one for the name and one for the HP.
