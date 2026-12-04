---
title: Tuples
type: code
runtime: any
check: tests
xp: 15
---
A **tuple** is a list that cannot be changed. You write it with round brackets:

```python
spawn = (10, 20)
print(spawn[0])
```

Indexing and slicing work like with lists, and you can loop over a tuple and use `len()`. But you cannot assign to an item (`spawn[0] = 5` raises a `TypeError`), and there is no `append`. That is the point: use a tuple for a fixed bundle of values that belong together, like a position `(x, y)`, a colour `(r, g, b)` or a date.

Two details:

- A tuple with one item needs a trailing comma: `(5,)`. Without the comma, `(5)` is just the number 5 in brackets.
- The brackets are often optional. `point = 3, 4` also makes a tuple.

Tuples have a lovely trick called **unpacking**. Assign a tuple to several names at once, and each name gets one value:

```python
x, y = spawn
print(x, y)
```

This prints `10 20`. It also lets you swap two variables in one line: `x, y = y, x`. No temporary variable is needed.

## Task

1. Create a tuple `spawn` containing `10` and `20`.
2. **Unpack** it into the variables `x` and `y`.
3. Swap the two values with `x, y = y, x`.
4. Print `x=` and `y=` in this format:

```text
x=20 y=10
```

```python starter
spawn = ()

# unpack spawn into x and y

# swap x and y in one line

print(f"x={x} y={y}")
```

```python solution
spawn = (10, 20)

x, y = spawn

x, y = y, x

print(f"x={x} y={y}")
```

```python tests
def test_spawn_is_tuple():
    assert isinstance(spawn, tuple), "spawn must be a tuple, written with round brackets"
    assert spawn == (10, 20), f"spawn should be (10, 20), but it is {spawn}"


def test_swapped():
    assert x == 20 and y == 10, f"After the swap x should be 20 and y should be 10, but x={x} and y={y}"


def test_output():
    assert OUTPUT.strip() == "x=20 y=10", "Print exactly: x=20 y=10"
```

## Hints
- Make the tuple with `spawn = (10, 20)`.
- Unpacking: `x, y = spawn` gives `x = 10` and `y = 20`.
- Swapping: `x, y = y, x`. Python evaluates the right side first, so it works without a helper variable.
