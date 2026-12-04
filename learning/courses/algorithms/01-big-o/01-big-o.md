---
title: How Fast Is Fast? (Big-O)
type: reading
runtime: any
xp: 5
---
Imagine the royal library holds one million scrolls. To find one scroll, you could walk past every shelf. Or, if the scrolls are sorted, you could jump to the middle, decide which half to keep, and repeat. Both methods work, but one takes a million steps and the other about **twenty**.

Computer scientists need a way to talk about this difference without caring about whose computer is faster. That tool is **Big-O notation**: it describes how the number of steps **grows** as the input size `n` grows.

## The common sizes

| Big-O | Name | Example | n = 1,000,000 |
|---|---|---|---|
| `O(1)` | constant | dict lookup `d["key"]`, list index `xs[5]` | 1 step |
| `O(log n)` | logarithmic | binary search | about 20 steps |
| `O(n)` | linear | looping over a list once | 1,000,000 steps |
| `O(n²)` | quadratic | a loop inside a loop | 10¹² steps (ouch) |

Rules of thumb:

- Ignore constants: `O(2n)` is just `O(n)`. We care about the *shape* of the growth.
- One loop over `n` items is `O(n)`. A loop nested in another loop over the same items is `O(n²)`.
- Halving the problem each step is `O(log n)`.

```python
def has_dragon(monsters):
    for m in monsters:       # up to n steps
        if m == "dragon":
            return True
    return False             # O(n)
```

## This chapter

You will implement the two classic ways to search a list: **linear search** (check everything, `O(n)`) and **binary search** (halve the range, `O(log n)`, but the list must be sorted). Then a quiz, and a boss that builds a library index.
