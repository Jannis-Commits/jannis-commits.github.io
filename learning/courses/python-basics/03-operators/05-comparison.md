---
title: Comparing Values
type: output
runtime: any
xp: 10
---
A comparison asks Python a yes/no question, and the answer is a boolean: `True` or `False`.

| Operator | Question |
|---|---|
| `==` | equal to? |
| `!=` | not equal to? |
| `<` | less than? |
| `>` | greater than? |
| `<=` | less than or equal? |
| `>=` | greater than or equal? |

The classic trap is mixing up `=` and `==`. A single `=` **stores** a value (`gold = 50`), while a double `==` **asks** whether two values are the same (`gold == 50`). They are completely different things.

Comparing also respects types, with one friendly exception: ints and floats are compared by their numeric value, so `5 == 5.0` is `True`. But text and numbers are never equal. The string `"5"` is not the number `5`.

Predict what this program prints. There are six lines, and each one is `True` or `False`:

```python show
gold = 50
print(gold == 50)
print(gold != 50)
print(gold > 100)
print(gold <= 50)
print(5 == 5.0)
print("5" == 5)
```

```text expected
True
False
False
True
True
False
```
