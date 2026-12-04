---
title: Reading Files
type: code
runtime: any
check: tests
xp: 15
---
Reading works the same way, with the default mode `"r"` (**read**). The simplest way is `read()`, which gives you the whole file as one string:

```python
f = open("notes.txt")
text = f.read()
f.close()

lines = text.splitlines()   # a list, one item per line, without the \n
```

`splitlines()` cuts the text at the line breaks and removes them. You can also loop straight over the file, which gives you one line at a time (each still ends in `\n`, so `strip()` it):

```python
f = open("notes.txt")
for line in f:
    print(line.strip())
f.close()
```

Each line you read is a **string**, even if it looks like a number. Convert it with `int()` before doing math.

If the file does not exist, `open()` raises a `FileNotFoundError`. A program only sees the files that are in its working folder. Each run starts with a fresh, empty folder, so the starter below first **writes** the score scroll for you. Your job is the reading part.

## Task

The starter writes a file `scores.txt` with one score per line. Below that code, read the file and add up all the scores into a variable `total`. Then print `Total: ` followed by the total, like `Total: 60`.

```python starter
# The scroll of scores (this part is done for you)
f = open("scores.txt", "w")
f.write("10\n20\n30\n")
f.close()

# Now read scores.txt, add up the numbers and print the total
total = 0
```

```python solution
# The scroll of scores (this part is done for you)
f = open("scores.txt", "w")
f.write("10\n20\n30\n")
f.close()

# Now read scores.txt, add up the numbers and print the total
total = 0
f = open("scores.txt")
for line in f:
    total += int(line)
f.close()
print(f"Total: {total}")
```

```python tests
def test_total():
    assert total == 60, f"total should be 60 (10 + 20 + 30), got {total!r}"


def test_total_is_a_number():
    assert isinstance(total, int), "total should be an int. Did you convert each line with int()?"


def test_printed():
    assert OUTPUT.strip().splitlines()[-1:] == ["Total: 60"], "Print the result as 'Total: 60'. Your output was: " + repr(OUTPUT.strip())
```

## Hints
- Open the file again with `f = open("scores.txt")`. The default mode is read.
- Loop with `for line in f:`. Each `line` is text like `"10\n"`, and `int(line)` can handle the line break.
- Add each number to `total`, close the file after the loop, then print with an f-string.
