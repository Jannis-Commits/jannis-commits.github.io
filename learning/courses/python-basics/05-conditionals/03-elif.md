---
title: elif
type: code
runtime: any
check: stdout
xp: 15
---
Two paths are not always enough. Python lets you chain more questions with `elif`, short for *else if*:

```python
power = 45
if power >= 90:
    print("Legendary")
elif power >= 50:
    print("Strong")
elif power >= 20:
    print("Average")
else:
    print("Weak")
```

Python checks the conditions **from top to bottom** and runs the block of the **first** one that is true. After that, it skips the rest of the chain. With `power = 45`, the first test fails, the second fails, the third is true, so it prints `Average`. It never even looks at `else`.

That means **order matters**. If you put `power >= 20` first, then a power of 95 would be called `Average`, because that test is true too and it comes first. Start with the strictest condition.

You can use as many `elif` blocks as you like, and the final `else` is optional. It catches everything that nothing above caught.

## Task

Give the hero a rank based on `score`:

- 90 or more: `Legend`
- 70 to 89: `Veteran`
- 50 to 69: `Rookie`
- anything lower: `Egg`

Print only the rank. With `score = 75` the output is:

```text
Veteran
```

```python starter
score = 75

# if / elif / elif / else, then print the rank
```

```python solution
score = 75

if score >= 90:
    print("Legend")
elif score >= 70:
    print("Veteran")
elif score >= 50:
    print("Rookie")
else:
    print("Egg")
```

```text expected
Veteran
```

## Hints
- Begin with the strictest rule: `if score >= 90:`.
- Then add `elif score >= 70:` and `elif score >= 50:`, each with its own indented `print`.
- Finish with `else:` for everything below 50. Because the chain stops at the first match, 75 never reaches the `Rookie` branch.
