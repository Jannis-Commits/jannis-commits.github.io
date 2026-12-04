---
title: Indexing
type: output
runtime: any
xp: 10
---
A string is a row of characters, and you can pick out a single one with square brackets. The position of a character is called its **index**, and here comes the big surprise: **counting starts at 0**.

```text
 d  r  a  g  o  n
 0  1  2  3  4  5
-6 -5 -4 -3 -2 -1
```

So for `word = "dragon"`:

- `word[0]` is the first character, `"d"`
- `word[2]` is the third character, `"a"`
- `word[-1]` is the **last** character, `"n"`. Negative numbers count from the end: `-1` is the last, `-2` the one before it, and so on.

Asking for a position that does not exist, like `word[6]`, stops the program with an `IndexError: string index out of range`.

Every character you pick out is itself a string of length one, so you can join pieces with `+` just as before.

Work out what this spell prints. Take care with the counting!

```python show
word = "dragon"
print(word[0])
print(word[2])
print(word[-1])
print(word[-3])
print(word[0] + word[-1])
```

```text expected
d
a
n
g
dn
```
