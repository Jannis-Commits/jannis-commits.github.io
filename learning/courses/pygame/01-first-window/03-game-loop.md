---
title: The Game Loop
type: code
runtime: pc
check: tests
gui: true
xp: 20
---
Games move because each frame, the **update** step changes the numbers that describe the world, and the **draw** step paints them. A very good habit is to keep the update step a **pure function**: it takes the current state and returns the new state, without touching the screen.

```python
def update(pos, vel):
    x, y = pos
    vx, vy = vel
    return (x + vx, y + vy)
```

A position `pos = (x, y)` and a velocity `vel = (vx, vy)` (pixels per frame). New position = old position + velocity. In pygame, `x` grows to the right and `y` grows **downward**, with `(0, 0)` in the top-left corner.

The game loop then looks like this:

```python
clock = pygame.time.Clock()
while running:
    for event in pygame.event.get():        # 1. events
        ...
    pos = update(pos, vel)                  # 2. update
    screen.fill((20, 20, 60))               # 3. draw
    pygame.draw.circle(screen, (80, 200, 120), pos, 20)
    pygame.display.flip()
    clock.tick(60)                          # wait so that we run at 60 frames per second
```

`pygame.draw.circle(surface, colour, centre, radius)` draws a filled circle. Because `update` has no pygame in it, PyQuest can test it without opening a window.

## Task

Write `update(pos, vel)` that returns the new position as a **tuple** `(x, y)`. The game loop below already uses it: press **Run** to watch a ball glide across the window, then **Submit** to check your function.

```python starter
import pygame


def update(pos, vel):
    # return the new position (x + vx, y + vy) as a tuple
    pass


def main():
    pygame.init()
    screen = pygame.display.set_mode((640, 360))
    pygame.display.set_caption("The Game Loop")
    clock = pygame.time.Clock()

    pos = (50, 180)
    vel = (3, 1)
    running = True
    while running:
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                running = False

        pos = update(pos, vel)

        screen.fill((20, 20, 60))
        pygame.draw.circle(screen, (80, 200, 120), (int(pos[0]), int(pos[1])), 20)
        pygame.display.flip()
        clock.tick(60)

    pygame.quit()


if __name__ == "__main__":
    main()
```

```python solution
import pygame


def update(pos, vel):
    x, y = pos
    vx, vy = vel
    return (x + vx, y + vy)


def main():
    pygame.init()
    screen = pygame.display.set_mode((640, 360))
    pygame.display.set_caption("The Game Loop")
    clock = pygame.time.Clock()

    pos = (50, 180)
    vel = (3, 1)
    running = True
    while running:
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                running = False

        pos = update(pos, vel)

        screen.fill((20, 20, 60))
        pygame.draw.circle(screen, (80, 200, 120), (int(pos[0]), int(pos[1])), 20)
        pygame.display.flip()
        clock.tick(60)

    pygame.quit()


if __name__ == "__main__":
    main()
```

```python tests
def test_moves_right_and_down():
    assert update((10, 20), (3, 1)) == (13, 21), "update((10, 20), (3, 1)) should be (13, 21)"


def test_negative_velocity():
    assert update((100, 100), (-5, -2)) == (95, 98), "negative velocity moves left/up: expected (95, 98)"


def test_standing_still():
    assert update((7, 7), (0, 0)) == (7, 7), "a zero velocity must not move the position"


def test_returns_tuple():
    result = update((0, 0), (1, 1))
    assert isinstance(result, tuple) and len(result) == 2, "update should return a tuple (x, y)"
```

## Hints
- Unpack both tuples first: `x, y = pos` and `vx, vy = vel`.
- The new position is `(x + vx, y + vy)`.
- Don't forget `return`: the loop assigns the result back with `pos = update(pos, vel)`.
