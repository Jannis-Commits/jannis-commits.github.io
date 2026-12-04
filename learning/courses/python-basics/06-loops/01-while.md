---
title: while Loops
type: code
runtime: any
check: stdout
xp: 10
---
Heroes repeat things: swing the sword, climb the stair, count the coins. A **loop** repeats a block of code. The first kind is `while`, which keeps going **as long as** its condition is true:

```python
count = 3
while count > 0:
    print(count)
    count -= 1
print("Liftoff!")
```

This prints `3`, `2`, `1` and then `Liftoff!`. Here is what happens: Python checks `count > 0`. If it is true, it runs the indented block, then jumps back up and checks again. When the condition finally becomes false, the loop ends and Python continues with the code after it.

The line `count -= 1` is the crucial one. It changes the variable so that the condition eventually turns false.

**Warning:** if nothing inside the loop ever makes the condition false, the loop runs **forever**. This is called an infinite loop, and it is one of the most famous bugs in programming. On this platform a run is stopped after 15 seconds, but you should always ask yourself: *what makes this loop end?*

## Task

The hero's torches are burning out. Starting with `torches = 4`, use a `while` loop to print how many are left, one line per torch, and reduce the number each time. After the loop, print `Darkness`.

```text
4 torches left
3 torches left
2 torches left
1 torches left
Darkness
```

(Yes, `1 torches` is bad grammar. The goblins do not care.)

```python starter
torches = 4

# while there are torches, print the message and use one up

print("Darkness")
```

```python solution
torches = 4

while torches > 0:
    print(f"{torches} torches left")
    torches -= 1

print("Darkness")
```

```text expected
4 torches left
3 torches left
2 torches left
1 torches left
Darkness
```

## Hints
- Use `while torches > 0:` and indent the loop body by 4 spaces.
- Inside the loop, print with an f-string: `print(f"{torches} torches left")`.
- Do not forget `torches -= 1` inside the loop. Without it, the loop never ends.
