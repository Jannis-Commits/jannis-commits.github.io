---
title: "Boss: The Grade Book"
type: code
runtime: any
check: tests
xp: 40
boss: true
---
The Academy of Arcane Arts keeps test scores in a 2D array: each **row** is one student, each **column** one exam. The headmaster wants answers, and fast.

Handy tools from this chapter and one new friend:

```python
scores.mean(axis=1)     # average of each row
scores.mean(axis=0)     # average of each column
scores.max()            # biggest value
np.argmax(arr)          # INDEX of the biggest value
np.minimum(arr, 100)    # cap every value at 100
```

## Task

Write three functions that take the 2D array `scores`:

- `student_averages(scores)` returns the average of each **student** (row) as an array.
- `best_student(scores)` returns the **row index** of the student with the highest average.
- `curve(scores, bonus)` returns a new array with `bonus` added to every score, but no score may go above **100**.

No loops. Everything is array math.

```python starter
import numpy as np


def student_averages(scores):
    pass


def best_student(scores):
    pass


def curve(scores, bonus):
    pass
```

```python solution
import numpy as np


def student_averages(scores):
    return scores.mean(axis=1)


def best_student(scores):
    return int(np.argmax(student_averages(scores)))


def curve(scores, bonus):
    return np.minimum(scores + bonus, 100)
```

```python tests
import numpy as np

SCORES = np.array([[80, 90, 70],
                   [60, 65, 70],
                   [95, 100, 90],
                   [50, 55, 60]])


def test_averages():
    avg = student_averages(SCORES)
    assert np.allclose(avg, [80, 65, 95, 55]), f"student_averages should give [80, 65, 95, 55], got {avg}"


def test_averages_shape():
    avg = student_averages(SCORES)
    assert avg.shape == (4,), "one average per student: the result must have shape (4,)"


def test_best():
    assert best_student(SCORES) == 2, "student 2 has the best average (95)"
    assert best_student(SCORES[::-1]) == 1, "after reversing the rows the best student is at index 1"


def test_curve_values():
    out = curve(SCORES, 10)
    assert out[0].tolist() == [90, 100, 80], "80+10, 90+10, 70+10 should be [90, 100, 80]"
    assert out[3].tolist() == [60, 65, 70], "row 3 should be [60, 65, 70]"


def test_curve_cap():
    out = curve(SCORES, 10)
    assert out.max() == 100, "no score may exceed 100"
    assert out[2].tolist() == [100, 100, 100], "95+10, 100+10, 90+10 are all capped at 100"


def test_curve_original_unchanged():
    data = SCORES.copy()
    curve(data, 5)
    assert (data == SCORES).all(), "curve must return a new array and leave the input alone"
```

## Hints
- `scores.mean(axis=1)` averages along each row. `axis=0` would average the columns, which is the wrong direction here.
- `np.argmax(...)` returns the index of the largest value. Wrap it in `int(...)` for a clean number.
- `np.minimum(scores + bonus, 100)` compares each element with 100 and keeps the smaller one: that is the cap.
