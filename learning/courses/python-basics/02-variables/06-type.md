---
title: Asking for the Type
type: output
runtime: any
xp: 10
---
How can you tell whether `7` is a number or the text `"7"`? Ask Python! The built-in function `type()` tells you what kind of value you are holding:

```python
print(type(42))
```

The answer looks like `<class 'int'>`. The word *class* is Python's fancy word for "kind of thing", and the name in quotes is the type: `int`, `float`, `str` (string) or `bool`.

Remember what decides the type:

- Quotes make text, so `"7"` is a `str`.
- A decimal point makes a float, so `7.0` is a `float`.
- `True` and `False` are `bool`.
- A variable has no type of its own. It simply has the type of the value it currently holds.

Read the spell below carefully. Some of these will not be what they first seem.

```python show
hero = "Mira"
level = 7
speed = 1.5
alive = True
print(type(hero))
print(type(level))
print(type(speed))
print(type(alive))
print(type("7"))
print(type(7.0))
```

Type exactly what appears on the screen, one line for each `print()`.

```text expected
<class 'str'>
<class 'int'>
<class 'float'>
<class 'bool'>
<class 'str'>
<class 'float'>
```
