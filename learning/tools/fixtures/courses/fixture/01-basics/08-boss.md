---
title: "Boss: The Banner"
type: code
runtime: any
check: tests
xp: 50
boss: true
---
Build a banner.

## Task
Print a banner with the word `PYQUEST` between two lines of `=` (10 characters each).

```python starter
# your code here
```

```python solution
line = "=" * 10
print(line)
print("PYQUEST".center(10))
print(line)
```

```python tests
def test_lines():
    lines = OUTPUT.splitlines()
    assert len(lines) == 3
    assert lines[0] == "=" * 10
    assert lines[2] == "=" * 10

def test_word():
    assert "PYQUEST" in OUTPUT
```
