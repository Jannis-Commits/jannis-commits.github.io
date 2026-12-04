---
title: Text is a String
type: code
runtime: any
check: tests
xp: 10
---
You have already used strings in `print("Hello")`. A **string** (type `str`) is any piece of text between quotes, and you can store it in a variable like any other value:

```python
guild = "Brave Foxes"
empty = ""          # an empty string is allowed
```

Single and double quotes are interchangeable, as long as the opening and closing quote match. That gives you a neat trick for text that contains a quote:

```python
print("It's dangerous!")      # an apostrophe inside double quotes
print('She said "run"')       # double quotes inside single quotes
```

There is one more thing to watch: **anything in quotes is text**, even digits. `"7"` is a string, while `7` is a number. They look the same when printed, but Python can do maths with one and not the other. We will turn text into numbers (and back) very soon.

## Task

Fill in the guild's noticeboard with three variables:

- `guild` holds the text `Brave Foxes`
- `motto` holds the text `It's dangerous to go alone!`
- `level_text` holds the **text** `7` (a string, not the number)

```python starter
guild = "Brave Foxes"
# motto: It's dangerous to go alone!
# level_text: the text 7
```

```python solution
guild = "Brave Foxes"
motto = "It's dangerous to go alone!"
level_text = "7"
```

```python tests
def _get(name):
    assert name in globals(), f"Create a variable called {name}"
    return globals()[name]


def test_guild():
    assert _get("guild") == "Brave Foxes", 'guild should be the text "Brave Foxes"'


def test_motto():
    assert _get("motto") == "It's dangerous to go alone!", "motto must match exactly, including the apostrophe and the exclamation mark"


def test_level_text():
    v = _get("level_text")
    assert isinstance(v, str), 'level_text must be text, so put the 7 in quotes: "7"'
    assert v == "7", 'level_text should be the text "7"'
```

## Hints
- The motto contains an apostrophe, so wrap it in **double** quotes: `"It's ..."`.
- Copy the sentence exactly. Capital letters and punctuation count.
- For `level_text`, put quotes around the digit so Python sees text instead of a number.
