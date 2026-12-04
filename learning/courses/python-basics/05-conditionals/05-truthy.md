---
title: Truthiness
type: output
runtime: any
xp: 10
---
Here is a secret: an `if` does not need a comparison. Python can ask almost **any value** whether it counts as true or false. This is called **truthiness**.

- **Falsy** values (count as `False`): `0`, `0.0`, and the empty string `""`. (`False` itself too, of course.)
- **Truthy** values: everything else. Every non-zero number, and every string with at least one character, even `" "` (a space) or `"False"`.

```python
name = ""
if name:
    print("You have a name")
else:
    print("You are nameless")
```

That prints `You are nameless`, because an empty string is falsy. This is a handy shortcut for "is there anything in here?".

You can see how Python judges a value with `bool()`, which converts to `True` or `False`:

```python
print(bool(0), bool(5))
```

That prints `False True`.

Predict the output of the spell below. Watch out for the sneaky text `"False"`: it is just a string with letters in it.

```python show
gold = 0
name = ""
if gold:
    print("You have gold")
else:
    print("Pockets empty")
if name:
    print("Hello,", name)
else:
    print("Hello, stranger")
if "False":
    print("This text counts as True")
print(bool(0.0), bool(-3), bool(" "))
```

Type exactly what is printed.

```text expected
Pockets empty
Hello, stranger
This text counts as True
False True True
```
