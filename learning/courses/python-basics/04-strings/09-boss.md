---
title: "Boss: Name Formatter"
type: code
runtime: any
check: tests
xp: 45
boss: true
---
The guild registrar receives names in all kinds of messy shapes: extra spaces, WRONG capitals, and every other mistake a tired clerk can make. Your job is to build a name formatter that tidies one up and creates a badge from it. This boss uses f-strings, concatenation, slicing, methods and `len()`.

The messy name is in the starter. It looks like `"  mIRA bRIGHTBLADE  "`, which is a first name and a last name, with spaces around them.

## Task

Create these variables:

- `clean`: `raw_name` with the outer spaces removed and Title Case, which gives `"Mira Brightblade"`
- `first_name`: sliced out of `clean` (the first 4 characters)
- `last_name`: sliced out of `clean` (everything after the space, using a start index)
- `initials`: the first letter of the first name joined with the first letter of the last name (`"MB"`)
- `tag`: an f-string like `BRIGHTBLADE, Mira`, which is the last name in capitals, a comma and space, then the first name
- `name_length`: the number of characters in `clean`
- `border`: the character `=` repeated `name_length` times

Then print this badge, five lines:

```text
================
Mira Brightblade
================
Initials: MB
Tag: BRIGHTBLADE, Mira
```

```python starter
raw_name = "  mIRA bRIGHTBLADE  "

# Create clean, first_name, last_name, initials, tag, name_length and border below
# Then print the five lines of the badge
```

```python solution
raw_name = "  mIRA bRIGHTBLADE  "

clean = raw_name.strip().title()
first_name = clean[:4]
last_name = clean[5:]
initials = first_name[0] + last_name[0]
tag = f"{last_name.upper()}, {first_name}"
name_length = len(clean)
border = "=" * name_length

print(border)
print(clean)
print(border)
print(f"Initials: {initials}")
print(f"Tag: {tag}")
```

```python tests
def _get(name):
    assert name in globals(), f"Create a variable called {name}"
    return globals()[name]


def test_clean():
    assert _get("clean") == "Mira Brightblade", f'clean should be "Mira Brightblade", got "{clean}". Use strip() and title()'


def test_first_name():
    assert _get("first_name") == "Mira", 'first_name should be "Mira". Slice the first 4 characters of clean'


def test_last_name():
    assert _get("last_name") == "Brightblade", 'last_name should be "Brightblade". Slice from index 5 to the end'


def test_initials():
    assert _get("initials") == "MB", 'initials should be "MB": the first letter of each name'


def test_tag():
    assert _get("tag") == "BRIGHTBLADE, Mira", 'tag should be "BRIGHTBLADE, Mira": last name in capitals, comma, space, first name'


def test_name_length():
    assert _get("name_length") == 16, "name_length should be 16. Use len(clean)"


def test_border():
    assert _get("border") == "=" * 16, 'border should be 16 equals signs: "=" * name_length'


def test_badge():
    want = ["=" * 16, "Mira Brightblade", "=" * 16, "Initials: MB", "Tag: BRIGHTBLADE, Mira"]
    got = OUTPUT.strip().splitlines()
    assert got == want, f"The badge should be these five lines: {want}. Your program printed: {got}"
```

## Hints
- Chain methods to clean in one step: `raw_name.strip().title()`.
- Indexes in `"Mira Brightblade"`: the first name is at `[0:4]`, the space is index 4, and the last name starts at index 5.
- Initials are two single characters joined with `+`: `first_name[0] + last_name[0]`. For the tag, `f"{last_name.upper()}, {first_name}"` does it in one line.
