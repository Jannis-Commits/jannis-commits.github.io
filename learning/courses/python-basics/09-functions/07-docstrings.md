---
title: Docstrings
type: reading
runtime: any
xp: 5
---
A function that nobody understands is a trap waiting to spring. Next week you will have forgotten what `calc(a, b, c)` was supposed to do. A **docstring** fixes that: it is a short description, written as a string, in the **first line of the function body**.

```python
def total_gold(coins, gems):
    """Return the gold value of coins (1 each) and gems (10 each)."""
    return coins + gems * 10
```

Triple quotes `"""` are the usual choice, because they can also span several lines:

```python
def heal(hp, amount=10, max_hp=100):
    """Return the hero's HP after healing.

    The result never goes above max_hp.
    """
    return min(hp + amount, max_hp)
```

Docstrings are not just comments. Python **keeps** them, and you can read them back at any time:

```python
print(total_gold.__doc__)
help(total_gold)
```

Editors also show them as a tooltip when you hover over a function call.

## Writing a good one

- Start with one short sentence that says **what the function does**, not how.
- Use the imperative: "Return the total", "Print a greeting".
- Mention anything surprising: what happens for empty input, or when it raises an error.
- Do not repeat the code in words. `# add one to x` above `x + 1` helps nobody.

A normal `#` comment explains a tricky line **inside** the code. A docstring explains the function **from the outside**, to the people who call it. You will write docstrings in the boss fight of this chapter, so the tests can find them.
