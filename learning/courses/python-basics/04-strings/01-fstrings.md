---
title: f-strings
type: code
runtime: any
check: stdout
xp: 10
---
So far, to mix text and variables you had to give `print()` several items. There is a nicer way: the **f-string**. Put the letter `f` right before the opening quote, and Python will fill in anything you place inside curly braces `{ }`:

```python
hero = "Mira"
level = 7
print(f"{hero} has reached level {level}!")
```

That prints `Mira has reached level 7!`. The braces are not limited to variable names. You can put a whole **expression** in them, and Python works it out:

```python
gold = 120
print(f"Double gold: {gold * 2}")   # Double gold: 240
```

You can also control how a number looks with a **format**. After a colon, `.2f` means "a float with 2 decimals", which is perfect for prices:

```python
price = 3
print(f"Price: {price:.2f}")   # Price: 3.00
```

Remember: without the leading `f`, the braces are just ordinary characters and Python prints them literally. Forgetting the `f` is the most common f-string mistake.

## Task

Turn the starter into two f-string lines that print exactly:

```text
Mira (level 7) carries 120 gold.
With a 10% bonus: 132.00
```

The second line must calculate the bonus from `gold` (multiply by `1.1`) and show 2 decimals.

```python starter
hero = "Mira"
level = 7
gold = 120

print("hero (level level) carries gold gold.")
print("With a 10% bonus: ")
```

```python solution
hero = "Mira"
level = 7
gold = 120

print(f"{hero} (level {level}) carries {gold} gold.")
print(f"With a 10% bonus: {gold * 1.1:.2f}")
```

```text expected
Mira (level 7) carries 120 gold.
With a 10% bonus: 132.00
```

## Hints
- Start the string with an `f` before the quote: `print(f"...")`, and put each variable in braces: `{hero}`.
- The second line needs an expression inside braces: `{gold * 1.1}`.
- Add `:.2f` after the expression, inside the braces, to show exactly two decimals: `{gold * 1.1:.2f}`.
