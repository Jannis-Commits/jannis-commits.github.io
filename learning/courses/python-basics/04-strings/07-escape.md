---
title: Escapes and Multiline
type: code
runtime: any
check: stdout
xp: 15
---
What if your text needs to contain a quote, or a line break, or a backslash? You **escape** the character: a backslash `\` tells Python "the next character is special".

| Escape | Result |
|---|---|
| `\n` | a new line |
| `\t` | a tab (a wide gap) |
| `\"` | a double quote |
| `\'` | a single quote |
| `\\` | one real backslash |

```python
print("Line one\nLine two")
print("She said \"run\"")
print("C:\\games")
```

This prints two lines, then `She said "run"`, then `C:\games`. Notice you need **two** backslashes to get one, because a single backslash always starts an escape.

For long texts there is a friendlier way: **triple quotes**. A string inside `"""` can span many lines, and the line breaks are kept exactly as you typed them:

```python
poem = """Roses are red,
Dragons are too."""
print(poem)
```

Careful: a line break right after the opening `"""` becomes part of the text, so start writing straight away.

## Task

Make the program print exactly these six lines:

```text
The guard said: "Halt!"
C:\guild\gate
Line one
Line two
Roses are red,
Dragons are too.
```

Use an escape for the quotes, doubled backslashes for the path, a single `print()` with `\n` for the two "Line" lines, and a triple-quoted string for the poem.

```python starter
print("The guard said: Halt!")
print("C:guildgate")
print("Line one Line two")
print("""""")
```

```python solution
print("The guard said: \"Halt!\"")
print("C:\\guild\\gate")
print("Line one\nLine two")
print("""Roses are red,
Dragons are too.""")
```

```text expected
The guard said: "Halt!"
C:\guild\gate
Line one
Line two
Roses are red,
Dragons are too.
```

## Hints
- Put a backslash in front of each quote that belongs to the text: `\"Halt!\"`. Single quotes around the string also work, and then no escape is needed.
- A path needs two backslashes for each one in the output: `"C:\\guild\\gate"`.
- Inside the triple quotes, press Enter where the poem has a line break. The second line of the poem must follow immediately.
