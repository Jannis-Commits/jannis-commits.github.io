---
title: String Methods
type: code
runtime: any
check: tests
xp: 15
---
Strings come with built-in tools called **methods**. A method is a function that belongs to a value, and you call it with a dot: `value.method()`.

```python
name = "mira the bold"
print(name.upper())     # MIRA THE BOLD
print(name.title())     # Mira The Bold
print(name.replace("bold", "brave"))   # mira the brave
```

Some of the most useful ones:

| Method | What it does |
|---|---|
| `.upper()` / `.lower()` | all capitals / all small letters |
| `.title()` | Capital Letter At Each Word |
| `.strip()` | removes spaces (and newlines) from both ends |
| `.replace(old, new)` | swaps every `old` piece for `new` |

The most important thing to know: **strings cannot be changed**, so a method never alters the original. It returns a **new** string. If you want to keep the result, store it:

```python
name = "mira"
name.upper()          # result is thrown away; name is still "mira"
name = name.upper()   # now name is "MIRA"
```

You can also chain methods: `raw.strip().title()` cleans first, then capitalises.

## Task

The clerk typed a name badly: `raw` is `"  mira the bold  "`, with spaces around it. Create:

- `clean`: `raw` without the surrounding spaces
- `shout`: `clean` in all capitals
- `proper`: `clean` in Title Case
- `renamed`: `clean` with `"bold"` replaced by `"brave"`

```python starter
raw = "  mira the bold  "

# clean = ...
# shout = ...
# proper = ...
# renamed = ...
```

```python solution
raw = "  mira the bold  "

clean = raw.strip()
shout = clean.upper()
proper = clean.title()
renamed = clean.replace("bold", "brave")
```

```python tests
def _get(name):
    assert name in globals(), f"Create a variable called {name}"
    return globals()[name]


def test_clean():
    assert _get("clean") == "mira the bold", "clean should be \"mira the bold\" with no spaces around it. Use raw.strip()"


def test_shout():
    assert _get("shout") == "MIRA THE BOLD", "shout should be \"MIRA THE BOLD\". Use clean.upper()"


def test_proper():
    assert _get("proper") == "Mira The Bold", "proper should be \"Mira The Bold\". Use clean.title()"


def test_renamed():
    assert _get("renamed") == "mira the brave", "renamed should be \"mira the brave\". Use clean.replace(\"bold\", \"brave\")"


def test_raw_unchanged():
    assert _get("raw") == "  mira the bold  ", "Leave raw alone: methods return new strings instead of changing the original"
```

## Hints
- Call a method with a dot and brackets: `raw.strip()`. Don't forget to store the result.
- `shout`, `proper` and `renamed` all start from `clean`, not from `raw`.
- `replace` takes two pieces of text: first the one to find, then the one to put in: `.replace("bold", "brave")`.
