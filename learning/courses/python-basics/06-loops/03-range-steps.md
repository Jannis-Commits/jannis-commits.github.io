---
title: range() Steps
type: output
runtime: any
xp: 10
---
`range()` has one more trick. With **three** numbers it is `range(start, stop, step)`. The step says how far to jump each time:

```python
for n in range(0, 10, 3):
    print(n)
```

This prints `0`, `3`, `6`, `9`. It still stops before reaching `stop`, so 12 is never reached.

A **negative** step counts downwards. Then the start must be larger than the stop:

```python
for n in range(3, 0, -1):
    print(n)
```

That prints `3`, `2`, `1`. The stop value `0` is excluded again.

And if the range cannot reach the stop from the start, for example `range(5, 5)` or counting up when you want to go down, it is simply **empty**. The loop body then runs zero times, and Python does not complain.

Predict what this program prints. Remember that every `range` stops *before* its stop value.

```python show
for n in range(2, 12, 4):
    print(n)
print("---")
for n in range(10, 0, -3):
    print(n)
print("---")
for n in range(5, 5):
    print(n)
print("done")
```

Type the output exactly, one value per line.

```text expected
2
6
10
---
10
7
4
1
---
done
```
