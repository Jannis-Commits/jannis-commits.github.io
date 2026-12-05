---
title: The Quest Brief
type: reading
runtime: any
xp: 5
---
In 1970 the mathematician John Conway invented a "game" that needs **no players**. You set up a grid of cells, each one *alive* or *dead*, press go, and watch the pattern evolve by itself. Shapes crawl, blink and even travel across the board. It is called the **Game of Life**.

## The rules

Every cell looks at its **8 neighbours** (sideways, up, down and diagonal), and then all cells change at the same time:

- A **live** cell with 2 or 3 live neighbours **survives**. Otherwise it dies (lonely or crowded).
- A **dead** cell with exactly 3 live neighbours is **born**.

That is all. Here is the "blinker", three cells that flip between a row and a column forever:

```text
. . . . .      . . . . .      . . . . .
. . . . .      . . # . .      . . . . .
. # # # .  ->  . . # . .  ->  . # # # .
. . . . .      . . # . .      . . . . .
. . . . .      . . . . .      . . . . .
```

## The quest

In the second half of the project you borrow the same NumPy tricks for **images**. A picture is just a 2-D array of brightness values, and a filter slides a small window over it. You will blur an image and find its edges.

1. **A Grid of Cells**: a NumPy 0/1 array, seeded random starts.
2. **Counting Neighbours**: every cell at once with `np.roll`.
3. **One Generation**: the rules as boolean masks and `np.where`.
4. **Gliders and Blinkers**: stamp patterns, run generations, find the period.
5. **Drawing Generations**: `plt.imshow` frames.
6. **Blurring Pixels**: a 3x3 mean filter on a pixel image.
7. **Finding Edges**: difference kernels and a threshold.
8. **Finish the Project**: report population counts and filter the image.

Your finished program prints something like this:

```text
Live cells per generation: [121, 142, 135, 125, 126, 118, 107, 129, 113, 126, 110]
Busiest generation: 1
Edge pixels: 56
```

Plus a figure with the original image, the blurred one and the edge map.

> **Before you start:** this project assumes the **NumPy course** (array maths, slicing, boolean masks, `np.where`) and a little matplotlib. If those feel rusty, a quick visit to the NumPy chapters will pay off. Everything runs in your browser with small arrays, so it is fast.
