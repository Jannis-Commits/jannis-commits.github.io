---
title: Looping over Lists
type: code
runtime: any
check: stdout
xp: 15
---
You already looped over a string, letter by letter. A list works the same way. A `for` loop hands you each item in order:

```python
party = ["Mage", "Knight", "Rogue"]
for hero in party:
    print(hero, "is ready")
```

That prints one line per hero. No index counting and no `range()` needed, and the loop ends by itself after the last item. Name the loop variable after one single entry (`hero` for `party`), so the code reads almost like English: *for each hero in party*.

Loops and lists are best friends. You can combine them with everything you know:

```python
total = 0
for price in [5, 12, 3]:
    total += price
```

or with `if` to pick certain items out of a list.

One thing to be careful about: do not add or remove items **from the list you are looping over** while looping. Python will skip items and you will get confusing results. Loop over the list, and collect the changes elsewhere.

## Task

The three heroes are in the list `party`. Use a `for` loop to print one line for each hero:

```text
Mage joins the battle!
Knight joins the battle!
Rogue joins the battle!
```

Then, after the loop, print `All heroes are ready`.

```python starter
party = ["Mage", "Knight", "Rogue"]

# loop over party and print a line for every hero

print("All heroes are ready")
```

```python solution
party = ["Mage", "Knight", "Rogue"]

for hero in party:
    print(f"{hero} joins the battle!")

print("All heroes are ready")
```

```text expected
Mage joins the battle!
Knight joins the battle!
Rogue joins the battle!
All heroes are ready
```

## Hints
- Start with `for hero in party:`.
- Inside the loop: `print(f"{hero} joins the battle!")`.
- The last `print` must not be indented, so it runs once after the loop.
