---
title: List Comprehensions
type: code
runtime: any
check: tests
xp: 20
---
Building a new list from an old one is such a common job that Python has a shortcut for it, the **list comprehension**. Compare these two ways to double every number:

```python
numbers = [1, 2, 3]

doubled = []
for n in numbers:
    doubled.append(n * 2)
```

```python
doubled = [n * 2 for n in numbers]
```

Both give `[2, 4, 6]`. The comprehension reads like a sentence: *give me `n * 2` for each `n` in `numbers`*. The recipe is:

```python
[expression for item in sequence]
```

You can add an `if` at the end to keep only some items:

```python
big = [n for n in numbers if n > 1]
```

That gives `[2, 3]`. The `if` filters the items, and the expression at the front transforms the ones that stay.

Comprehensions create a **new** list and leave the original unchanged. They are neat for short transformations. When the logic gets long or complicated, a normal `for` loop is easier to read, and there is no shame in using one.

## Task

You have `numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]`. Use comprehensions to create:

- `squares`: the square of every number (`n * n`)
- `even_squares`: the squares of only the **even** numbers (use `if n % 2 == 0`)

Then print `even_squares`.

```python starter
numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

squares = []
even_squares = []

print(even_squares)
```

```python solution
numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

squares = [n * n for n in numbers]
even_squares = [n * n for n in numbers if n % 2 == 0]

print(even_squares)
```

```python tests
def test_squares():
    assert squares == [1, 4, 9, 16, 25, 36, 49, 64, 81, 100], f"squares should hold the square of every number, but it is {squares}"


def test_even_squares():
    assert even_squares == [4, 16, 36, 64, 100], f"even_squares should be [4, 16, 36, 64, 100], but it is {even_squares}"


def test_output():
    assert OUTPUT.strip() == "[4, 16, 36, 64, 100]", "Print the even_squares list"
```

## Hints
- The shape is `[n * n for n in numbers]`.
- For the filter, add the condition at the end: `[n * n for n in numbers if n % 2 == 0]`.
- The `if` comes **after** the `for part`, and the expression to calculate stays at the front.
