---
title: Slicing
type: code
runtime: any
check: tests
xp: 15
---
An index picks **one** character. A **slice** cuts out a whole piece, using a colon between two numbers: `text[start:stop]`.

The rule to remember is that the slice begins at `start` and stops **just before** `stop`. The stop index is excluded.

```python
word = "dragonfly"
print(word[0:6])   # dragon   (indexes 0 to 5)
print(word[6:9])   # fly      (indexes 6 to 8)
```

Leave a number out and Python fills in the edge for you:

```python
print(word[:6])    # dragon   (from the start)
print(word[6:])    # fly      (to the end)
print(word[-3:])   # fly      (the last three characters)
```

A third number is the **step**. A step of `-1` walks backwards, which reverses the string:

```python
print(word[::-1])  # ylfognard
```

Slices never raise an `IndexError`: if you ask for more than exists, you simply get what is there. And like everything with strings, slicing creates a new string and leaves the original untouched.

## Task

An ancient scroll reads `"Fireball of Doom"`. Use slices (no retyping the text!) to create:

- `first_word`: the first 8 characters, `"Fireball"`
- `middle`: the word `"of"` (indexes 9 and 10)
- `last_word`: the last 4 characters, `"Doom"`, using a negative index
- `backwards`: the whole scroll reversed

```python starter
scroll = "Fireball of Doom"

# first_word = ...
# middle = ...
# last_word = ...
# backwards = ...
```

```python solution
scroll = "Fireball of Doom"

first_word = scroll[:8]
middle = scroll[9:11]
last_word = scroll[-4:]
backwards = scroll[::-1]
```

```python tests
def _get(name):
    assert name in globals(), f"Create a variable called {name}"
    return globals()[name]


def test_first_word():
    assert _get("first_word") == "Fireball", "first_word should be \"Fireball\". Slice from the start up to index 8: scroll[:8]"


def test_middle():
    assert _get("middle") == "of", "middle should be \"of\". The slice starts at index 9 and stops before index 11"


def test_last_word():
    assert _get("last_word") == "Doom", "last_word should be \"Doom\". Try scroll[-4:]"


def test_backwards():
    assert _get("backwards") == "mooD fo llaberiF", "backwards should be the whole scroll reversed. Use a step of -1: scroll[::-1]"
```

## Hints
- `scroll[:8]` takes everything before index 8.
- For `"of"`, count the characters: `F` is index 0, and the space before `of` is index 8. The slice `[9:11]` stops before index 11.
- Negative numbers count from the end: `[-4:]` means "the last four characters". A step of `-1` reverses: `[::-1]`.
