---
title: Checkpoint
type: quiz
runtime: any
xp: 10
---
Before the boss, check that Big-O and the two searches are clear in your mind.

```quiz
? A loop that visits each of `n` items exactly once is which Big-O?
- `O(1)`
- `O(log n)`
* `O(n)`
- `O(n²)`
> One visit per item means the steps grow in step with `n`: linear time.
```

```quiz
? What must be true before you can use binary search on a list?
- It must contain only numbers
- It must have an even number of items
* It must be sorted
- It must not contain duplicates
> Binary search throws away half the list based on a comparison, which only works if the items are in order.
```

```quiz
? You search a sorted list of 1,000,000 items with binary search. About how many items do you look at in the worst case?
- 1,000,000
- 500,000
- 1,000
* About 20
> Each step halves the range: 1,000,000 -> 500,000 -> ... down to 1 takes about 20 halvings (log2 of a million).
```

```quiz
? Which operation is `O(1)`, constant time?
- Checking `x in my_list`
- Sorting a list
* Looking up a key in a dict, like `prices["ale"]`
- Printing every item of a list
> A dict jumps straight to its entry (via hashing), no matter how many entries it has. `x in my_list` is a linear search.
```

```quiz
? A loop inside another loop, both over the same `n` items, is typically:
- `O(n)`
- `O(2n)`
* `O(n²)`
- `O(log n)`
> For each of the n outer steps you do n inner steps, so n × n = n² steps.
```
