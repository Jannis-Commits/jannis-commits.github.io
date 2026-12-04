---
title: Joining Strings
type: code
runtime: any
check: tests
xp: 15
---
f-strings are not the only way to build text. Strings also understand two of the operators you already know:

- **`+` joins** (concatenates) two strings: `"Fire" + "ball"` is `"Fireball"`.
- **`*` repeats** a string: `"ha" * 3` is `"hahaha"`.

```python
first = "Mira"
title = "the Bold"
full_name = first + " " + title   # remember the space!
border = "=" * 20
print(border)
print(full_name)
print(border)
```

Python joins **exactly** what you give it, so spaces must be added yourself. `"Mira" + "the Bold"` becomes `Mirathe Bold`.

There is one catch. You can only `+` a string with another string. Mixing it with a number is an error:

```python
level = 7
print("Level: " + level)   # TypeError: can only concatenate str (not "int") to str
```

The cure is the conversion you learned earlier: `"Level: " + str(level)`. In practice an f-string like `f"Level: {level}"` avoids the problem altogether, but you will meet `+` in lots of code, so you need to read it fluently.

## Task

Create three variables:

- `full_name` joins `first_name`, a single space, and `title`
- `border` is the character `=` repeated `20` times
- `level_line` is the text `"Level: "` joined with the number `level` converted by `str()`

```python starter
first_name = "Mira"
title = "the Bold"
level = 7

# full_name = ...
# border = ...
# level_line = ...

print(border)
print(full_name)
print(level_line)
print(border)
```

```python solution
first_name = "Mira"
title = "the Bold"
level = 7

full_name = first_name + " " + title
border = "=" * 20
level_line = "Level: " + str(level)

print(border)
print(full_name)
print(level_line)
print(border)
```

```python tests
def _get(name):
    assert name in globals(), f"Create a variable called {name}"
    return globals()[name]


def test_full_name():
    assert _get("full_name") == "Mira the Bold", f'full_name should be "Mira the Bold", got "{full_name}". Did you add the space between the words?'


def test_border():
    assert _get("border") == "=" * 20, "border should be 20 equals signs. Try \"=\" * 20"


def test_level_line():
    assert _get("level_line") == "Level: 7", 'level_line should be "Level: 7". Use "Level: " + str(level)'


def test_output():
    want = ["=" * 20, "Mira the Bold", "Level: 7", "=" * 20]
    assert OUTPUT.strip().splitlines() == want, "The program should print the border, the name, the level line and the border again"
```

## Hints
- A space is a string too: `first_name + " " + title`.
- To repeat a string, multiply it by a number: `"=" * 20`.
- `"Level: " + level` fails, because `level` is a number. Convert it first with `str(level)`.
