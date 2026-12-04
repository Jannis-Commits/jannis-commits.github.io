---
title: Checkpoint
type: quiz
runtime: any
xp: 10
---
Time to test your knowledge of dicts and sets. Answer every question correctly to pass.

```quiz
? Given `d = {"a": 1, "b": 2}`, what does `d["c"]` do?
- Returns `None`
- Returns `0`
* Raises a `KeyError`
- Adds the key `"c"` to the dict
> Looking up a missing key with square brackets crashes with a `KeyError`. Use `d.get("c")` if you want `None` instead.
```

```quiz
? What does `scores.get("Ann", 0)` return when `"Ann"` is not a key of `scores`?
- `None`
- A `KeyError`
* `0`
- `"Ann"`
> The second argument of `get()` is the fallback value. This is the heart of the counting pattern: `counts[x] = counts.get(x, 0) + 1`.
```

```quiz
? What does `for k, v in d.items():` give you on each round?
- Only the keys
- Only the values
* One key and its value
- The position and the key
> `.items()` yields key-value pairs. Python unpacks each pair into the two loop variables.
```

```quiz
? What is the result of `len(set([1, 2, 2, 3, 3, 3]))`?
- `6`
- `2`
* `3`
- `1`
> A set keeps every value only once, so the six numbers shrink to `{1, 2, 3}`, which has 3 items.
```
