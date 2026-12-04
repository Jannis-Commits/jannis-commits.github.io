---
title: Making Things Move
type: code
runtime: pc
check: tests
gui: true
xp: 20
---
To make something move, an Entity needs an **`update`** method. Ursina calls it **once per frame** for every entity that has one. Inside, `time.dt` is the time in seconds since the last frame, so that `speed * time.dt` moves things at the same speed on slow and fast computers.

```python
class Crystal(Entity):
    def update(self):
        self.rotation_y += 90 * time.dt     # 90 degrees per second
```

> Ursina's `time` (from `from ursina import *`) shadows Python's `time` module. Use `time.dt` for the frame time, and do not `import time` yourself.

A good habit is to keep the **maths in plain functions** that know nothing about Ursina, and let `update` just call them. Those functions are easy to test:

```python
def spin(angle, speed, dt):
    return (angle + speed * dt) % 360
```

The `% 360` keeps the angle between 0 and 360 so that it never grows without bound.

## Task

Write two pure functions:

- `spin(angle, speed, dt)` returns the new angle: `angle + speed * dt`, wrapped into the range `0 <= angle < 360`.
- `bob_height(t, base, amplitude)` returns `base + amplitude * sin(t)`, a height that floats up and down. Use `math.sin`. (`t` is in radians.)

The `Crystal` class already calls them. Press **Run** to see the crystal spin and float, then **Submit** to check the functions.

```python starter
import math
from ursina import *


def spin(angle, speed, dt):
    pass


def bob_height(t, base, amplitude):
    pass


class Crystal(Entity):
    def __init__(self):
        super().__init__(model="diamond", color=color.azure, scale=1.5)
        self.t = 0

    def update(self):
        self.t += time.dt * 2
        self.rotation_y = spin(self.rotation_y, 90, time.dt)
        self.y = bob_height(self.t, 0, 0.4)


def main():
    app = Ursina(title="Making Things Move")
    Crystal()
    EditorCamera()
    app.run()


if __name__ == "__main__":
    main()
```

```python solution
import math
from ursina import *


def spin(angle, speed, dt):
    return (angle + speed * dt) % 360


def bob_height(t, base, amplitude):
    return base + amplitude * math.sin(t)


class Crystal(Entity):
    def __init__(self):
        super().__init__(model="diamond", color=color.azure, scale=1.5)
        self.t = 0

    def update(self):
        self.t += time.dt * 2
        self.rotation_y = spin(self.rotation_y, 90, time.dt)
        self.y = bob_height(self.t, 0, 0.4)


def main():
    app = Ursina(title="Making Things Move")
    Crystal()
    EditorCamera()
    app.run()


if __name__ == "__main__":
    main()
```

```python tests
import math


def test_spin_basic():
    assert spin(0, 90, 1) == 90, "spin(0, 90, 1) should be 90"
    assert spin(10, 60, 0.5) == 40, "spin(10, 60, 0.5) should be 40"


def test_spin_wraps():
    assert spin(350, 20, 1) == 10, "spin(350, 20, 1) should wrap around to 10"
    assert spin(0, 720, 1) == 0, "two full turns end at 0"


def test_spin_negative():
    assert spin(10, -20, 1) == 350, "spin(10, -20, 1) should wrap to 350 (Python's % does this for you)"


def test_bob_height():
    assert bob_height(0, 2, 1) == 2, "at t = 0 the height equals base"
    assert abs(bob_height(math.pi / 2, 2, 1) - 3) < 1e-9, "at t = pi/2, sin is 1, so the height is base + amplitude = 3"
    assert abs(bob_height(3 * math.pi / 2, 2, 1) - 1) < 1e-9, "at t = 3pi/2, sin is -1, so the height is base - amplitude = 1"
```

## Hints
- `spin`: `(angle + speed * dt) % 360`. The remainder operator does the wrapping.
- `bob_height`: `base + amplitude * math.sin(t)`. `import math` is already at the top.
- Both functions need a `return`. They don't touch any Entity, which is what makes them testable.
