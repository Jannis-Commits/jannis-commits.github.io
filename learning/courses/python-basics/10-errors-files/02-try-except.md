---
title: try / except
type: code
runtime: any
check: tests
xp: 15
---
To handle an exception instead of crashing, wrap the risky code in a `try` block and say what to do in an `except` block:

```python
try:
    amount = int("dragon")
    print("Parsed!")
except ValueError:
    print("That is not a number")
```

How it works:

1. Python runs the code in `try` line by line.
2. If **no** exception happens, the `except` block is skipped.
3. If a `ValueError` happens, Python jumps straight to the `except ValueError` block. The rest of the `try` block is skipped (so `Parsed!` is never printed above).

Always name the exception you expect, like `ValueError`. A bare `except:` hides every bug, even typos. You can also catch several types with a tuple, `except (ValueError, TypeError):`, and look at the exception itself with `as`:

```python
except ValueError as err:
    print("Oops:", err)
```

After the `try`/`except`, the program carries on normally, so your function can recover and `return` a sensible fallback value.

## Task

Write `safe_int(text, default=0)`. It tries to turn `text` into an integer with `int()`. If that fails with a `ValueError`, it returns `default` instead.

```text
safe_int("42")        -> 42
safe_int("abc")       -> 0
safe_int("abc", -1)   -> -1
```

```python starter
def safe_int(text, default=0):
    pass
```

```python solution
def safe_int(text, default=0):
    try:
        return int(text)
    except ValueError:
        return default
```

```python tests
def test_valid_numbers():
    assert safe_int("42") == 42, 'safe_int("42") should return 42'
    assert safe_int("-7") == -7, 'safe_int("-7") should return -7'
    assert safe_int(" 12 ") == 12, 'safe_int(" 12 ") should return 12 (int() ignores surrounding spaces)'


def test_invalid_text_uses_default():
    assert safe_int("abc") == 0, 'safe_int("abc") should return the default 0'
    assert safe_int("") == 0, 'safe_int("") should return 0, an empty string is not a number'


def test_decimal_text_is_not_an_int():
    assert safe_int("3.5") == 0, 'safe_int("3.5") should return 0: int("3.5") raises a ValueError'


def test_custom_default():
    assert safe_int("abc", -1) == -1, 'safe_int("abc", -1) should return -1'
    assert safe_int("9", -1) == 9, 'safe_int("9", -1) should return 9, the default is only for failures'
```

## Hints
- Put `return int(text)` inside a `try:` block.
- Add `except ValueError:` at the same indentation as `try`, and return `default` inside it.
- You do not need an `if`. Let `int()` decide whether the text is valid.
