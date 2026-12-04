---
title: "Boss: The Spinning Crystal"
type: code
runtime: pc
check: tests
gui: true
xp: 45
boss: true
---
The wizard's tower needs a magic crystal that floats above the pedestal, spins, and answers to the player's commands. Let's build it from the tested pieces of this chapter.

Plan:

- `spin(angle, speed, dt)` and `bob_height(t, base, amplitude)` are the maths you already know.
- `change_speed(speed, key)` is new: the **up arrow** makes the crystal spin faster, the **down arrow** slower.

The `Crystal` entity (provided) glues these functions together with `update` and `input`, exactly as you learned.

## Task

Write three pure functions:

- `spin(angle, speed, dt)`: returns `(angle + speed * dt) % 360`.
- `bob_height(t, base, amplitude)`: returns `base + amplitude * math.sin(t)`.
- `change_speed(speed, key)`:
  - key `"up arrow"` returns `speed + 45`, but never more than **360**;
  - key `"down arrow"` returns `speed - 45`, but never less than **0**;
  - any other key returns `speed` unchanged.

Press **Run** to try the crystal (up/down arrows change the spin speed), then **Submit**.

```python starter
import math
from ursina import *


def spin(angle, speed, dt):
    pass


def bob_height(t, base, amplitude):
    pass


def change_speed(speed, key):
    pass


class Crystal(Entity):
    def __init__(self):
        super().__init__(model="diamond", color=color.cyan, scale=1.5)
        self.t = 0
        self.speed = 90

    def update(self):
        self.t += time.dt * 2
        self.rotation_y = spin(self.rotation_y, self.speed, time.dt)
        self.y = bob_height(self.t, 1, 0.3)

    def input(self, key):
        self.speed = change_speed(self.speed, key)


def main():
    app = Ursina(title="The Spinning Crystal")
    Entity(model="cube", color=color.dark_gray, scale=(2, 0.5, 2), y=-0.25)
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


def change_speed(speed, key):
    if key == "up arrow":
        return min(speed + 45, 360)
    if key == "down arrow":
        return max(speed - 45, 0)
    return speed


class Crystal(Entity):
    def __init__(self):
        super().__init__(model="diamond", color=color.cyan, scale=1.5)
        self.t = 0
        self.speed = 90

    def update(self):
        self.t += time.dt * 2
        self.rotation_y = spin(self.rotation_y, self.speed, time.dt)
        self.y = bob_height(self.t, 1, 0.3)

    def input(self, key):
        self.speed = change_speed(self.speed, key)


def main():
    app = Ursina(title="The Spinning Crystal")
    Entity(model="cube", color=color.dark_gray, scale=(2, 0.5, 2), y=-0.25)
    Crystal()
    EditorCamera()
    app.run()


if __name__ == "__main__":
    main()
```

```python tests
import math


def test_spin():
    assert spin(0, 90, 1) == 90, "spin(0, 90, 1) should be 90"
    assert spin(350, 20, 1) == 10, "spin(350, 20, 1) should wrap to 10"
    assert spin(10, 0, 5) == 10, "speed 0 means no rotation"


def test_bob_height():
    assert bob_height(0, 1, 0.3) == 1, "at t = 0 the height equals base"
    assert abs(bob_height(math.pi / 2, 1, 0.3) - 1.3) < 1e-9, "at t = pi/2 the height is base + amplitude"
    assert abs(bob_height(-math.pi / 2, 1, 0.3) - 0.7) < 1e-9, "at t = -pi/2 the height is base - amplitude"


def test_speed_up():
    assert change_speed(90, "up arrow") == 135, 'change_speed(90, "up arrow") should be 135'
    assert change_speed(350, "up arrow") == 360, "speed must not exceed 360"
    assert change_speed(360, "up arrow") == 360, "speed stays at the maximum 360"


def test_slow_down():
    assert change_speed(90, "down arrow") == 45, 'change_speed(90, "down arrow") should be 45'
    assert change_speed(30, "down arrow") == 0, "speed must not go below 0"
    assert change_speed(0, "down arrow") == 0, "speed stays at the minimum 0"


def test_other_keys():
    assert change_speed(90, "space") == 90, "other keys must not change the speed"
    assert change_speed(90, "up arrow up") == 90, '"up arrow up" is the key release and must not change the speed'
```

## Hints
- `spin` and `bob_height` are the same as in the previous lesson. `import math` is at the top already.
- For the limits, `min(speed + 45, 360)` and `max(speed - 45, 0)` are shorter than an `if`.
- Compare the key with `==`: `if key == "up arrow":`. A release event is `"up arrow up"`, which is a different string, so it falls through to `return speed`.
- The last line of `change_speed` should be `return speed` for all other keys.
