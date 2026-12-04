---
title: "Pattern Magic: Regex"
type: code
runtime: any
check: tests
xp: 20
---
Sometimes you do not know the exact text you are looking for, only its *shape*: "four digits, a dash, two digits...". **Regular expressions** (regex) describe shapes. Python's `re` module runs them.

```python
import re

text = "Dragon seen on 2024-03-15 and again on 2024-04-02."

re.findall(r"\d{4}-\d{2}-\d{2}", text)
# ['2024-03-15', '2024-04-02']
```

Always write patterns as **raw strings** `r"..."`, so backslashes are left alone.

The core vocabulary:

| Pattern | Meaning |
|---|---|
| `\d` | a digit |
| `\w` | a letter, digit or `_` |
| `\s` | whitespace |
| `.` | any character |
| `+` | one or more of the previous |
| `*` | zero or more of the previous |
| `{4}` | exactly 4 of the previous |
| `[A-Z]` | one character from the set |
| `^` and `$` | start and end of the text |
| `( )` | a **group**: capture that part |

Groups let you pull parts out:

```python
m = re.match(r"\[(\w+)\] (.*)", "[ERROR] Gate broken")
if m:
    print(m.group(1))   # ERROR
    print(m.group(2))   # Gate broken
```

`re.match` tries to match at the start of the text and returns `None` if there is no match. `re.search` finds the pattern anywhere. `re.sub(pattern, replacement, text)` replaces matches.

## Task

Write:

- `find_dates(text)` returns a list of all dates in the form `YYYY-MM-DD` found in the text.
- `parse_line(line)` takes a log line like `"[ERROR] Gate broken"` and returns a tuple `(level, message)` such as `("ERROR", "Gate broken")`. If the line does not have this shape, return `None`.

```python starter
import re


def find_dates(text):
    pass


def parse_line(line):
    pass
```

```python solution
import re


def find_dates(text):
    return re.findall(r"\d{4}-\d{2}-\d{2}", text)


def parse_line(line):
    m = re.match(r"\[(\w+)\] (.*)", line)
    if m is None:
        return None
    return m.group(1), m.group(2)
```

```python tests
def test_find_dates():
    text = "Dragon on 2024-03-15, then 2024-04-02. Not a date: 12-5-2024."
    assert find_dates(text) == ["2024-03-15", "2024-04-02"], f"got {find_dates(text)}"


def test_find_dates_none():
    assert find_dates("nothing to see here") == [], "no dates should give an empty list"


def test_parse_line():
    assert parse_line("[ERROR] Gate broken") == ("ERROR", "Gate broken"), 'parse_line("[ERROR] Gate broken") should be ("ERROR", "Gate broken")'
    assert parse_line("[INFO] All quiet on the wall") == ("INFO", "All quiet on the wall"), "INFO lines should parse too"


def test_parse_line_invalid():
    assert parse_line("just some noise") is None, "a line without [LEVEL] should return None"
    assert parse_line("") is None, "an empty line should return None"
```

## Hints
- A date is `\d{4}-\d{2}-\d{2}`: 4 digits, a dash, 2 digits, a dash, 2 digits. `re.findall` returns all matches as a list.
- For log lines, the square brackets are special in regex, so escape them: `\[` and `\]`. Wrap the parts you want to keep in `( )`.
- `m = re.match(...)` returns `None` when it fails, so check `if m is None` before using `m.group(...)`.
