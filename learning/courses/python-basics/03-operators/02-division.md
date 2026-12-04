---
title: "/ vs // vs %"
type: output
runtime: any
xp: 10
---
Division is where Python gets interesting. It has **three** division-related operators, and each answers a different question. Imagine sharing 17 gold coins among 5 adventurers:

- `/` is **true division**. It gives the exact answer, and it *always* returns a float: `17 / 5` is `3.4`.
- `//` is **floor division**. It tells you how many whole coins each adventurer gets by rounding **down** to a whole number: `17 // 5` is `3`.
- `%` is the **remainder** (also called *modulo*). It tells you what is left over: `17 % 5` is `2`.

Two details cause famous surprises:

- Because `/` always makes a float, even a perfect division like `10 / 2` gives `5.0`, not `5`.
- Floor division rounds toward the **lower** number, not toward zero. For negative numbers that means going down: `-7 // 2` is `-4`, since `-4` is below `-3.5`.

The remainder is more useful than it looks. `n % 2` is `0` for even numbers, and `%` is how you check whether something divides evenly.

Work out what this spell prints, one line per `print()`.

```python show
print(17 / 5)
print(17 // 5)
print(17 % 5)
print(10 / 2)
print(-7 // 2)
print(8 % 4)
```

```text expected
3.4
3
2
5.0
-4
0
```
