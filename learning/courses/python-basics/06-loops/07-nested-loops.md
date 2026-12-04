---
title: Nested Loops
type: code
runtime: any
check: stdout
xp: 15
---
Just like `if` statements, loops can be **nested**. The inner loop runs completely for every single round of the outer loop:

```python
for row in range(1, 3):
    for col in range(1, 4):
        print(f"row {row}, col {col}")
```

The outer loop runs 2 times and the inner loop runs 3 times *per outer round*, so there are 2 x 3 = 6 lines. Think of a clock: for each hour, the minutes tick through all their values.

Here is the order of the output:

```text
row 1, col 1
row 1, col 2
row 1, col 3
row 2, col 1
row 2, col 2
row 2, col 3
```

The inner loop is indented by 4 more spaces. Nested loops are the way to go through grids, tables and every combination of two things. They also multiply the work: a loop of 100 inside a loop of 100 runs the inner body 10,000 times, so use them with a little respect.

Remember that `break` only leaves the **innermost** loop.

## Task

Two heroes fight in 2 rounds, and in each round every hero strikes 3 times. Use nested loops, the outer over `round_no` in 1 to 2 and the inner over `strike` in 1 to 3, to print:

```text
Round 1, strike 1
Round 1, strike 2
Round 1, strike 3
Round 2, strike 1
Round 2, strike 2
Round 2, strike 3
```

```python starter
# outer loop: rounds 1 and 2
# inner loop: strikes 1, 2 and 3
```

```python solution
for round_no in range(1, 3):
    for strike in range(1, 4):
        print(f"Round {round_no}, strike {strike}")
```

```text expected
Round 1, strike 1
Round 1, strike 2
Round 1, strike 3
Round 2, strike 1
Round 2, strike 2
Round 2, strike 3
```

## Hints
- The outer loop is `for round_no in range(1, 3):`, and the inner loop goes **inside** it.
- The inner loop is `for strike in range(1, 4):`, indented by 4 spaces more than the outer one.
- The `print` sits inside the inner loop, so it runs 6 times in total.
