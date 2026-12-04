---
title: Broken Boss
type: code
runtime: any
check: tests
xp: 50
boss: true
---
This lesson is broken on purpose: the solution fails the test and the starter passes.

## Task
Return the double of a number.

```python starter
def double(x):
    return x * 2
```

```python solution
def double(x):
    return x + 1
```

```python tests
def test_double():
    assert double(4) == 8
```
