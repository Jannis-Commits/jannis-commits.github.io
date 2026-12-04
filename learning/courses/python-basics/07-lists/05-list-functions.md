---
title: "len, sum, min, max, sorted"
type: code
runtime: any
check: tests
xp: 15
---
Python ships with handy functions that work on whole lists, so you do not have to write loops for the common jobs. You already know `len()` from strings:

```python
prices = [30, 5, 120, 45]
print(len(prices))
print(sum(prices))
print(min(prices))
print(max(prices))
```

- `len(list)` is the number of items: `4`.
- `sum(list)` adds up all the numbers: `200`.
- `min(list)` is the smallest item: `5`.
- `max(list)` is the largest item: `120`.
- `sorted(list)` returns a **new** list in ascending order: `[5, 30, 45, 120]`. Add `reverse=True` to sort from largest to smallest.

Important: `sorted()` does not change the original list. It builds a new one, so you should keep the result in a variable if you want to use it:

```python
ordered = sorted(prices)
```

`sum` only works on numbers, but `min`, `max` and `sorted` also work on strings (alphabetical order). With these five tools you can answer most simple questions about a list in a single line.

## Task

A merchant sells items with these prices:

```python
prices = [30, 5, 120, 45, 8]
```

Create these variables, using the functions above:

- `count`: how many prices there are
- `total`: the sum of all prices
- `cheapest` and `priciest`: the minimum and maximum
- `ordered`: the prices sorted from smallest to largest

Then print `Cheapest: ` followed by the cheapest price.

```python starter
prices = [30, 5, 120, 45, 8]

count = 0
total = 0
cheapest = 0
priciest = 0
ordered = []

print(f"Cheapest: {cheapest}")
```

```python solution
prices = [30, 5, 120, 45, 8]

count = len(prices)
total = sum(prices)
cheapest = min(prices)
priciest = max(prices)
ordered = sorted(prices)

print(f"Cheapest: {cheapest}")
```

```python tests
def test_count_and_total():
    assert count == 5, f"count should be 5, but it is {count}"
    assert total == 208, f"total should be 208, but it is {total}"


def test_min_max():
    assert cheapest == 5, f"cheapest should be 5, but it is {cheapest}"
    assert priciest == 120, f"priciest should be 120, but it is {priciest}"


def test_sorted():
    assert ordered == [5, 8, 30, 45, 120], f"ordered should be [5, 8, 30, 45, 120], but it is {ordered}"
    assert prices == [30, 5, 120, 45, 8], "prices itself must stay unchanged: sorted() builds a new list"


def test_output():
    assert OUTPUT.strip() == "Cheapest: 5", "Print exactly: Cheapest: 5"
```

## Hints
- `len(prices)` counts the items, `sum(prices)` adds them up.
- `min(prices)` and `max(prices)` find the extremes.
- `ordered = sorted(prices)` gives a new sorted list. Do not use anything that changes `prices`.
