---
title: Reacting to Keys
type: code
runtime: pc
check: manual
gui: true
xp: 15
---
There are two ways to listen to the keyboard in Ursina.

**1. Held keys**, checked every frame inside `update`. `held_keys["d"]` is `1` while the key is held and `0` otherwise, so a difference of two keys gives a direction of `-1`, `0` or `1`:

```python
def update(self):
    self.x += (held_keys["d"] - held_keys["a"]) * 5 * time.dt
```

**2. Key events**, delivered once per press to a method named `input`:

```python
def input(self, key):
    if key == "space":
        self.color = color.random_color()
```

`key` is a string like `"space"`, `"a"`, `"enter"`, `"left arrow"`, `"escape"`. Key releases come as `"a up"`.

Both methods belong inside your Entity class. Ursina calls them for every entity that has them.

Use `held_keys` for continuous movement (walking) and `input` for single actions (jump, shoot, change colour).

## Task

Finish the `Hero` class so that:

1. `W` / `S` move the cube **forward/backward** along `z`, `A` / `D` move it **left/right** along `x`. Speed: 5 units per second (multiply by `time.dt`).
2. Pressing **space** gives the cube a new random colour: `self.color = color.random_color()`.

Press **Run**, steer the cube, press space, then close the window and click **It works!**.

```python starter
from ursina import *


class Hero(Entity):
    def __init__(self):
        super().__init__(model="cube", color=color.orange, scale=1)

    def update(self):
        # Move with held_keys: d/a for x, w/s for z. Do not forget * 5 * time.dt
        pass

    def input(self, key):
        # React to the space key here
        pass


def main():
    app = Ursina(title="Reacting to Keys")
    Entity(model="plane", color=color.dark_gray, scale=20, y=-0.5)
    Hero()
    EditorCamera()
    app.run()


if __name__ == "__main__":
    main()
```

```python solution
from ursina import *


class Hero(Entity):
    def __init__(self):
        super().__init__(model="cube", color=color.orange, scale=1)

    def update(self):
        self.x += (held_keys["d"] - held_keys["a"]) * 5 * time.dt
        self.z += (held_keys["w"] - held_keys["s"]) * 5 * time.dt

    def input(self, key):
        if key == "space":
            self.color = color.random_color()


def main():
    app = Ursina(title="Reacting to Keys")
    Entity(model="plane", color=color.dark_gray, scale=20, y=-0.5)
    Hero()
    EditorCamera()
    app.run()


if __name__ == "__main__":
    main()
```

## Hints
- `held_keys["d"] - held_keys["a"]` is `1` for right, `-1` for left, and `0` if neither or both are held.
- Multiply by `5 * time.dt` and add the result to `self.x` (or `self.z`).
- In `input`, compare the key string: `if key == "space":`.
- Click into the game window first, so that it receives the key presses.
