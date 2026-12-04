---
title: Why NumPy?
type: reading
runtime: any
xp: 5
---
A wizard who casts one spell per goblin is going to be tired by the end of the day. A wizard who casts **one spell on the whole goblin horde** goes home early. That is NumPy.

**NumPy** is Python's library for fast number crunching. Its star is the **array**: a grid of numbers, all of the same type, stored tightly in memory.

## The problem with lists

Say you want to double every damage value:

```python
damage = [4, 8, 15, 16, 23, 42]
doubled = []
for d in damage:
    doubled.append(d * 2)
```

With a NumPy array you simply write:

```python
import numpy as np

damage = np.array([4, 8, 15, 16, 23, 42])
doubled = damage * 2      # [ 8 16 30 32 46 84]
```

No loop. The operation happens on **every element at once**, in fast compiled code. This style is called **vectorization**, and it is the key idea of the whole course.

## Why it matters

- **Speed**: arrays are often 10 to 100 times faster than loops over lists.
- **Short code**: fewer loops means fewer bugs.
- **Foundation**: pandas (the next course chapter), matplotlib, machine learning and image processing all stand on NumPy arrays.

By convention everyone imports it as `np`:

```python
import numpy as np
```

In this chapter you will create arrays, do math on them, learn about **shapes** (rows and columns) and finish with a Grade Book boss. NumPy runs in your browser too, so first-time loading may take a moment while the library is fetched.
