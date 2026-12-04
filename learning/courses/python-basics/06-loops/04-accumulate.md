---
title: Running Totals
type: code
runtime: any
check: tests
xp: 15
---
A very common loop job is **accumulating**: building up one result from many values. The recipe has three steps:

1. Create a variable **before** the loop that starts at a neutral value, usually `0`.
2. Inside the loop, **update** it with `+=`.
3. Use the result **after** the loop.

```python
total = 0
for n in range(1, 4):
    total += n
print(total)
```

Follow the variable round by round: `total` starts at 0, becomes 1, then 3, then 6. The program prints `6`.

The most common mistake is putting `total = 0` **inside** the loop. Then it resets to 0 in every round and you only ever keep the last value. The starting line belongs above the loop.

You can accumulate other things too: multiply with `*=` (start at 1, not 0!), or build a longer string with `+=` (start with `""`).

## Task

Six treasure chests stand in a row. Chest number `k` holds `k * 10` gold coins (chest 1 holds 10, chest 2 holds 20, and so on).

Use a loop over the chest numbers 1 to 6 and collect the gold in a variable called `total`. Then print `Total gold: ` followed by the total.

```python starter
total = 0

# loop over the chest numbers 1 to 6 and add each chest's gold to total

print(f"Total gold: {total}")
```

```python solution
total = 0

for chest in range(1, 7):
    total += chest * 10

print(f"Total gold: {total}")
```

```python tests
def test_total_variable():
    assert "total" in globals(), "Keep a variable called total"
    assert total == 210, f"total should be 210 (10+20+30+40+50+60), but it is {total}"


def test_output():
    assert OUTPUT.strip() == "Total gold: 210", 'Print exactly: Total gold: 210'
```

## Hints
- Loop with `for chest in range(1, 7):`. The stop value 7 is excluded, so you get chests 1 to 6.
- Inside the loop, add the gold of the current chest: `total += chest * 10`.
- Keep `total = 0` above the loop, and keep the final `print` outside of it (not indented).
