---
title: len() and in
type: code
runtime: any
check: tests
xp: 10
---
Two more handy tools for strings.

**`len()`** counts the characters in a string, spaces and punctuation included, and returns an `int`:

```python
word = "dragon"
print(len(word))        # 6
print(len("a b"))       # 3 (the space counts)
```

The last valid index of a string is always `len(text) - 1`, which is why `text[len(text)]` causes an `IndexError`.

**`in`** asks "is this piece of text somewhere inside that one?". It returns a boolean:

```python
print("rag" in word)    # True
print("Rag" in word)    # False: upper and lower case differ
print("z" not in word)  # True: not in asks the opposite
```

Like the comparisons from chapter 3, these are questions with a `True` or `False` answer. Soon you will use such answers to make decisions in your program.

## Task

The castle gate has a password policy. With `password` set to `"dragonfire"`, create:

- `pw_length`: the number of characters in the password
- `has_fire`: whether `"fire"` is inside the password
- `has_ice`: whether `"ice"` is inside the password
- `is_long_enough`: whether the password has **at least 8** characters (use `len()` and a comparison)

```python starter
password = "dragonfire"

# pw_length = ...
# has_fire = ...
# has_ice = ...
# is_long_enough = ...
```

```python solution
password = "dragonfire"

pw_length = len(password)
has_fire = "fire" in password
has_ice = "ice" in password
is_long_enough = len(password) >= 8
```

```python tests
def _get(name):
    assert name in globals(), f"Create a variable called {name}"
    return globals()[name]


def test_pw_length():
    assert _get("pw_length") == 10, "pw_length should be 10. Use len(password)"


def test_has_fire():
    assert _get("has_fire") is True, 'has_fire should be True: "fire" in password'


def test_has_ice():
    assert _get("has_ice") is False, 'has_ice should be False: "ice" is not inside "dragonfire"'


def test_is_long_enough():
    assert _get("is_long_enough") is True, "is_long_enough should be True: len(password) >= 8"
```

## Hints
- `len(password)` gives the number of characters.
- `"fire" in password` already is a `True` or `False`, so just store it.
- Combine `len()` with a comparison from chapter 3: `len(password) >= 8`.
