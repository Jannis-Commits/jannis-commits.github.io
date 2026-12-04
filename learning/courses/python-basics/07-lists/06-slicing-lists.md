---
title: Slicing Lists
type: output
runtime: any
xp: 10
---
You sliced strings with `[start:stop:step]`. Lists use exactly the same syntax, and the result is a **new list**:

```python
runes = ["fire", "ice", "wind"]
print(runes[0:2])
```

That prints `['fire', 'ice']`: the start is included, the stop is excluded.

The rules in short:

- Leave out `start` to begin at the very beginning, and leave out `stop` to go to the very end.
- Negative numbers count from the end: `[-2:]` means "the last two".
- `step` jumps over items: `[::2]` takes every second one.
- Slices are forgiving. A stop that is too large is just cut at the end, and an empty slice gives `[]`. No `IndexError`.

Printing a list shows square brackets and quotes, so `print(["a", "b"])` shows `['a', 'b']`. Type those characters too.

Predict the output of these slices:

```python show
runes = ["fire", "ice", "wind", "earth", "light", "dark"]
print(runes[1:3])
print(runes[:2])
print(runes[-2:])
print(runes[::2])
print(runes[4:100])
print(runes[3:3])
```

Type the output exactly, one line per `print`, including the brackets and quotes.

```text expected
['ice', 'wind']
['fire', 'ice']
['light', 'dark']
['fire', 'wind', 'light']
['light', 'dark']
[]
```
