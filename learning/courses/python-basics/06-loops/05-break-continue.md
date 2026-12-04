---
title: break and continue
type: code
runtime: any
check: stdout
xp: 15
---
Two small keywords give you control **inside** a loop:

- `break` ends the whole loop immediately.
- `continue` skips the rest of the current round and jumps to the next one.

```python
for n in range(1, 10):
    if n == 3:
        continue
    if n == 6:
        break
    print(n)
```

This prints `1`, `2`, `4`, `5`. When `n` is 3, `continue` skips the `print`. When `n` is 6, `break` leaves the loop for good, so 6, 7, 8 and 9 never appear.

`break` is great for searching: stop as soon as you found what you wanted, instead of wasting time. It is also the safe way to leave a `while` loop early. `continue` is great for ignoring values you do not care about.

Both keywords are almost always used inside an `if`, because you want them to trigger only for certain values. They only affect the **innermost** loop they sit in.

## Task

Loop over the numbers 1 to 29 (use `range(1, 30)`). For each number `n`:

- If `n` is **odd**, skip it with `continue`. (`n % 2 == 1` tells you it is odd.)
- If `n` is **greater than 12**, stop the loop with `break`.
- Otherwise print `n`.

```text
2
4
6
8
10
12
```

```python starter
for n in range(1, 30):
    # skip the odd numbers

    # stop after 12

    print(n)
```

```python solution
for n in range(1, 30):
    if n % 2 == 1:
        continue
    if n > 12:
        break
    print(n)
```

```text expected
2
4
6
8
10
12
```

## Hints
- First check: `if n % 2 == 1:` with `continue` indented below it.
- Second check: `if n > 12:` with `break` below it.
- The `print(n)` stays at the loop's indentation level, after both checks. It only runs for numbers that survived them.
