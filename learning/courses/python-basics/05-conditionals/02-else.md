---
title: else
type: code
runtime: any
check: stdout
xp: 10
---
An `if` alone says what to do when the condition is true. Often you also want a plan B. That is what `else` is for:

```python
mana = 2
if mana >= 5:
    print("Cast the fireball!")
else:
    print("Too tired, rest first")
```

Exactly **one** of the two blocks runs, never both and never neither. If `mana >= 5` is true, the first block runs. Otherwise the `else` block runs.

Notes on the shape:

- `else` is lined up with its `if`, at the same indentation.
- `else` has a colon too, but **no condition**. It simply means "in every other case".
- The code inside each block is indented by 4 spaces.

Think of a fork in the road: the program walks down one path, and then both paths meet again at the next unindented line.

## Task

The cave is dark. The hero carries `torch_oil`. If there is **any oil left** (more than 0), print `The torch burns bright`. Otherwise, print `Darkness falls`.

With `torch_oil = 0` the output should be:

```text
Darkness falls
```

```python starter
torch_oil = 0

# if there is oil left, the torch burns bright, else darkness falls
```

```python solution
torch_oil = 0

if torch_oil > 0:
    print("The torch burns bright")
else:
    print("Darkness falls")
```

```text expected
Darkness falls
```

## Hints
- Start with `if torch_oil > 0:` and print the bright torch message inside it.
- Add `else:` on its own line, lined up with the `if`, and print the darkness message inside it.
- Try changing `torch_oil` to 3 and run again: the other branch should run. Then set it back to 0 before you submit.
