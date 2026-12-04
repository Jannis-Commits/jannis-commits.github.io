---
title: Your First Cube
type: code
runtime: pc
check: manual
gui: true
xp: 15
---
An **Entity** is anything that lives in your 3D world. Give it a `model` and it becomes visible:

```python
cube = Entity(model="cube", color=color.orange, scale=2)
```

Useful ingredients:

- Models that come with Ursina: `"cube"`, `"sphere"`, `"diamond"`, `"plane"`, `"quad"`.
- Colours: `color.orange`, `color.azure`, `color.green`, `color.red`, `color.white`, and more.
- Position and size: `position=(x, y, z)`, `scale=2` (or `scale=(2, 1, 2)`), `rotation=(x, y, z)` in degrees. You can also change them later: `cube.y = 1`.

By default the camera looks at the origin `(0, 0, 0)` from a distance. If you add **`EditorCamera()`**, you can fly around your scene: right-click and drag to look around, middle-click and drag to pan, scroll to zoom.

Everything that creates the window goes into `main()`, started from the guard, as you learned in the setup lesson.

## Task

Complete `main()` so that the scene contains:

1. an **orange cube** with `scale=2` and a slight tilt (`rotation=(20, 30, 0)`),
2. a **green plane** as ground (`model="plane"`, `scale=10`, `y=-1.5`),
3. an `EditorCamera()` so you can look around.

Press **Run**, look around with the right mouse button, close the window and click **It works!**.

```python starter
from ursina import *


def main():
    app = Ursina(title="My First Cube")
    # Create the cube, the ground and the EditorCamera here
    app.run()


if __name__ == "__main__":
    main()
```

```python solution
from ursina import *


def main():
    app = Ursina(title="My First Cube")
    cube = Entity(model="cube", color=color.orange, scale=2, rotation=(20, 30, 0))
    ground = Entity(model="plane", color=color.green, scale=10, y=-1.5)
    EditorCamera()
    app.run()


if __name__ == "__main__":
    main()
```

## Hints
- `Entity(model="cube", color=color.orange, scale=2, rotation=(20, 30, 0))` makes the cube in one line.
- The ground is also an `Entity`, with `model="plane"`. A negative `y` moves it below the cube.
- Create entities **after** `Ursina()` and **before** `app.run()`: `run()` does not return until the window closes.
- If the window does not appear, make sure that the PC server is running and check its console for errors.
