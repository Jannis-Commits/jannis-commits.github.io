---
title: for and range()
type: code
runtime: any
check: stdout
xp: 10
---
When you already know **how many times** to repeat, a `for` loop is cleaner than `while`. It goes through a sequence of values and gives each one to a variable, one at a time. The `range()` function builds a sequence of numbers:

```python
for i in range(3):
    print("Swing", i)
```

This prints `Swing 0`, `Swing 1` and `Swing 2`. Notice two things:

- `range(3)` starts at **0** and stops **before** 3. So it gives exactly three numbers: 0, 1, 2.
- The loop variable (`i` here, but you can choose any name) holds the current value in each round.

Counting from zero feels odd at first, but you will meet it again and again in programming. If you want to start somewhere else, give `range()` two numbers, the start and the stop. The start is included, the stop is **not**:

```python
for n in range(5, 8):
    print(n)
```

That prints `5`, `6`, `7`. A `for` loop with `range` has no risk of running forever, because the number of rounds is fixed from the start.

## Task

The guild marches for four days. Use a `for` loop with `range()` to print one line per day, with the day numbers 1 to 4:

```text
Day 1: marching
Day 2: marching
Day 3: marching
Day 4: marching
```

```python starter
# loop over the day numbers 1, 2, 3 and 4
```

```python solution
for day in range(1, 5):
    print(f"Day {day}: marching")
```

```text expected
Day 1: marching
Day 2: marching
Day 3: marching
Day 4: marching
```

## Hints
- You need `range(start, stop)` with the start included and the stop excluded.
- To get the days 1, 2, 3, 4 the stop value must be 5.
- Print inside the loop with `print(f"Day {day}: marching")`.
