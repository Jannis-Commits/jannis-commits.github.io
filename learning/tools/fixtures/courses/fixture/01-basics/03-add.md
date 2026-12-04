---
title: Write add()
type: code
runtime: any
check: tests
xp: 20
---
Functions are defined with `def`.

## Task
Define `add(a, b)` that returns the sum, and print `add(2, 3)`.

```python starter
def add(a, b):
    pass
```

```python solution
def add(a, b):
    return a + b

print(add(2, 3))
```

```python tests
def test_add():
    assert add(2, 3) == 5

def test_negative():
    assert add(-1, 1) == 0, "add(-1, 1) should be 0"

def test_prints():
    assert "5" in OUTPUT
```

## Hints
- `return` sends a value back.
