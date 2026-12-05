---
title: Indexing 1-D Arrays
type: code
runtime: any
check: tests
xp: 15
---
Every element of an array has a numbered seat, starting at **0**. Square brackets pick one element by its seat number:

```python
import numpy as np

loot = np.array([5, 12, 7, 30, 18, 3])

print(loot[0])    # 5    (the first one)
print(loot[3])    # 30
print(loot[-1])   # 3    (negative numbers count from the END)
print(loot[-2])   # 18
```

`loot[-1]` is the last element, `loot[-2]` the one before it, and so on. No need to work out `len(loot) - 1` yourself. Just like Python lists, asking for a seat that does not exist (like `loot[6]` here) raises an `IndexError`.

You can also **assign** to a seat to change that single element:

```python
loot[0] = 50
print(loot)   # [50 12  7 30 18  3]
```

## Task

The array `loot` is already forged for you. Fill in these variables:

- `first`: the first element of `loot`
- `third`: the element at index `2`
- `last`: the last element, using a **negative** index
- `second_last`: the element before the last one

Then change the element at index `1` of `loot` to `100`.

```python starter
import numpy as np

loot = np.array([5, 12, 7, 30, 18, 3])

first = None
third = None
last = None
second_last = None
```

```python solution
import numpy as np

loot = np.array([5, 12, 7, 30, 18, 3])

first = loot[0]
third = loot[2]
last = loot[-1]
second_last = loot[-2]
loot[1] = 100
```

```python tests
import numpy as np


def test_first():
    assert first == 5, "first should be the element at index 0, which is 5"


def test_third():
    assert third == 7, "third should be the element at index 2, which is 7"


def test_last():
    assert last == 3, "last should be loot[-1], which is 3"


def test_second_last():
    assert second_last == 18, "second_last should be loot[-2], which is 18"


def test_assignment():
    assert loot.tolist() == [5, 100, 7, 30, 18, 3], f"loot[1] should now be 100, but loot is {loot.tolist()}"
```

## Hints
- Counting starts at 0, so the first element is `loot[0]` and the third is `loot[2]`.
- `loot[-1]` is the last element and `loot[-2]` the one before it.
- To change an element, put the seat on the left of `=`: `loot[1] = 100`.
