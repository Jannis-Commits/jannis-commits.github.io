---
title: get() and Missing Keys
type: output
runtime: any
xp: 10
---
Looking up a key that is missing crashes your program with a `KeyError`:

```python
stock = {"apple": 3}
print(stock["pear"])   # KeyError: 'pear'
```

Often a missing key is not a disaster, you just want a fallback. That is what the `.get()` method is for. It looks up a key, and if there is no such key it quietly returns a default instead of crashing:

- `stock.get("pear")` returns `None` when the key is missing. `None` is Python's way of saying "nothing here".
- `stock.get("pear", 0)` returns the value you pass as the **second argument** when the key is missing.

And to simply ask whether a key exists, use `in`, which gives back `True` or `False`.

Predict what this spell prints. Take care with each line.

```python show
stock = {"apple": 3}
print(stock.get("apple"))
print(stock.get("pear"))
print(stock.get("pear", 0))
print("pear" in stock)
print(stock)
```

Type the output exactly, line by line. Remember that `get()` only **reads**: it never adds the missing key to the dict.

```text expected
3
None
0
False
{'apple': 3}
```
