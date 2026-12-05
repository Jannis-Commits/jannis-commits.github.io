---
title: Checkpoint
type: quiz
runtime: any
xp: 10
---
Before the tournament begins, answer these questions. All of them must be right.

```quiz
? Why do we create the generator with a fixed seed, like `np.random.default_rng(42)`?
- It makes the random numbers truly unpredictable
- It makes the program run faster
* The same seed gives the same sequence, so every run gives the same results
- It restricts the numbers to the range 0 to 42
> A generator follows a recipe that starts at the seed. Same seed, same numbers, so results are reproducible.
```

```quiz
? Which call rolls a normal six-sided die 10 times?
- `rng.integers(1, 6, size=10)`
* `rng.integers(1, 7, size=10)`
- `rng.random(1, 6, size=10)`
- `rng.integers(6, size=10) + 7`
> The upper limit of `integers` is excluded, so `(1, 7)` gives 1 to 6. `rng.integers(1, 6)` would never show a 6.
```

```quiz
? The data is `[10, 11, 12, 13, 1000]`. Which statement is true?
- The median is bigger than the mean
* The mean is much bigger than the median, because of the outlier 1000
- The mean and median are the same
- The standard deviation is 0
> The median is 12, while the mean is dragged up to 209.2 by the single huge value.
```

```quiz
? What does `np.percentile(data, 90)` tell you?
- The value 90% of the way between the min and the max
- 90% of the average
* A value that about 90% of the data falls below
- The 90th element of the array
> A percentile is about rank, not position: 90% of the data lies below the 90th percentile.
```
