---
title: Adding and Removing
type: code
runtime: any
check: tests
xp: 15
---
Lists can grow and shrink. They come with built-in actions called **methods**, which you call with a dot, just like the string methods you know (`.upper()`):

```python
bag = ["potion", "rope"]
bag.append("map")
print(bag)
```

- `append(x)` adds `x` to the **end** of the list. Now `bag` is `['potion', 'rope', 'map']`.
- `remove(x)` deletes the **first** item that equals `x`. If it is not in the list, Python raises a `ValueError`.
- `pop()` removes the **last** item and *gives it back*, so you can keep it in a variable. `pop(0)` removes the item at index 0 instead.

```python
bag.remove("rope")
last = bag.pop()
print(last)
print(bag)
```

This prints `map` and then `['potion']`.

Notice that these methods change the list **in place**. You write `bag.append("map")` on its own line. Do not write `bag = bag.append("map")`: `append` returns `None`, and you would lose your list!

## Task

Your bag starts as `["potion", "rope", "torch"]`. Change it step by step:

1. Append `"map"` to the end.
2. Remove `"rope"`.
3. Pop the last item and store it in a variable called `dropped`.

Then print `bag` and `dropped`. Try to predict what the bag looks like in the end before you run it.

```python starter
bag = ["potion", "rope", "torch"]

# 1. append "map"
# 2. remove "rope"
# 3. dropped = the popped last item

print(bag)
print(dropped)
```

```python solution
bag = ["potion", "rope", "torch"]

bag.append("map")
bag.remove("rope")
dropped = bag.pop()

print(bag)
print(dropped)
```

```python tests
def test_bag():
    assert bag == ["potion", "torch"], f'In the end bag should be ["potion", "torch"], but it is {bag}'


def test_dropped():
    assert dropped == "map", f'dropped should be "map" (the last item after appending), but it is {dropped!r}'


def test_output():
    assert OUTPUT.strip().splitlines() == ["['potion', 'torch']", "map"], "Print bag first, then dropped"
```

## Hints
- `bag.append("map")` adds to the end, `bag.remove("rope")` deletes by value.
- After the append, the last item is `"map"`, so `pop()` removes and returns it: `dropped = bag.pop()`.
- Do the steps in the given order. Remove `"rope"` before the pop.
