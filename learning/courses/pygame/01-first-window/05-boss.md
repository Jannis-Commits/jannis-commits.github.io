---
title: "Boss: The Bouncing Slime"
type: code
runtime: pc
check: tests
gui: true
xp: 45
boss: true
---
A green slime is trapped in a small arena and keeps bouncing off the walls. This boss puts together the game loop, drawing and a bit of game logic.

The slime is a circle with a centre `pos = (x, y)`, a radius `r` and a velocity `vel = (vx, vy)`. The arena is `bounds = (width, height)`, with the top-left corner at `(0, 0)`.

To bounce, you check each axis on its own:

```python
x = x + vx
if x - r < 0:             # hit the left wall
    x = r                 # put the slime back inside
    vx = abs(vx)          # now move right
elif x + r > width:       # hit the right wall
    x = width - r
    vx = -abs(vx)         # now move left
```

The same logic works for `y` with the top (`0`) and the bottom (`height`).

## Task

Write two pure functions:

- `update(pos, vel, bounds, radius)` returns a tuple `(new_pos, new_vel)`: move by the velocity first, then bounce off every wall the slime has crossed (circle edge outside the arena). Put the slime back so that it exactly touches the wall, and flip the matching velocity component.
- `slime_rect(pos, radius)` returns a `pygame.Rect` that is the square around the slime: top-left `(x - radius, y - radius)`, width and height `2 * radius`. The game loop uses it for the slime's "body".

The game loop is provided. Press **Run** to watch the slime bounce, then **Submit**.

```python starter
import pygame


def update(pos, vel, bounds, radius):
    pass


def slime_rect(pos, radius):
    pass


def main():
    pygame.init()
    bounds = (640, 360)
    screen = pygame.display.set_mode(bounds)
    pygame.display.set_caption("Bouncing Slime")
    clock = pygame.time.Clock()

    radius = 24
    pos = (100, 100)
    vel = (4, 3)
    running = True
    while running:
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                running = False

        pos, vel = update(pos, vel, bounds, radius)

        screen.fill((25, 25, 45))
        body = slime_rect(pos, radius)
        pygame.draw.ellipse(screen, (90, 210, 110), body)
        pygame.draw.circle(screen, (20, 60, 30), (body.centerx - 8, body.centery - 4), 4)
        pygame.draw.circle(screen, (20, 60, 30), (body.centerx + 8, body.centery - 4), 4)
        pygame.display.flip()
        clock.tick(60)

    pygame.quit()


if __name__ == "__main__":
    main()
```

```python solution
import pygame


def update(pos, vel, bounds, radius):
    x, y = pos
    vx, vy = vel
    width, height = bounds

    x += vx
    y += vy

    if x - radius < 0:
        x = radius
        vx = abs(vx)
    elif x + radius > width:
        x = width - radius
        vx = -abs(vx)

    if y - radius < 0:
        y = radius
        vy = abs(vy)
    elif y + radius > height:
        y = height - radius
        vy = -abs(vy)

    return (x, y), (vx, vy)


def slime_rect(pos, radius):
    x, y = pos
    return pygame.Rect(x - radius, y - radius, radius * 2, radius * 2)


def main():
    pygame.init()
    bounds = (640, 360)
    screen = pygame.display.set_mode(bounds)
    pygame.display.set_caption("Bouncing Slime")
    clock = pygame.time.Clock()

    radius = 24
    pos = (100, 100)
    vel = (4, 3)
    running = True
    while running:
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                running = False

        pos, vel = update(pos, vel, bounds, radius)

        screen.fill((25, 25, 45))
        body = slime_rect(pos, radius)
        pygame.draw.ellipse(screen, (90, 210, 110), body)
        pygame.draw.circle(screen, (20, 60, 30), (body.centerx - 8, body.centery - 4), 4)
        pygame.draw.circle(screen, (20, 60, 30), (body.centerx + 8, body.centery - 4), 4)
        pygame.display.flip()
        clock.tick(60)

    pygame.quit()


if __name__ == "__main__":
    main()
```

```python tests
import pygame

BOUNDS = (200, 100)


def test_free_movement():
    pos, vel = update((50, 50), (3, 2), BOUNDS, 10)
    assert pos == (53, 52), f"in open space the slime just moves by its velocity, got {pos}"
    assert vel == (3, 2), f"the velocity must not change in open space, got {vel}"


def test_bounce_right():
    pos, vel = update((188, 50), (5, 0), BOUNDS, 10)
    assert pos == (190, 50), f"the slime should touch the right wall at x = 190, got {pos}"
    assert vel == (-5, 0), f"vx should flip to -5, got {vel}"


def test_bounce_left():
    pos, vel = update((12, 50), (-5, 1), BOUNDS, 10)
    assert pos == (10, 51), f"the slime should touch the left wall at x = 10, got {pos}"
    assert vel == (5, 1), f"vx should flip to 5, got {vel}"


def test_bounce_bottom_and_top():
    pos, vel = update((100, 88), (0, 4), BOUNDS, 10)
    assert pos == (100, 90) and vel == (0, -4), f"bottom wall: expected ((100, 90), (0, -4)), got {(pos, vel)}"
    pos, vel = update((100, 12), (0, -4), BOUNDS, 10)
    assert pos == (100, 10) and vel == (0, 4), f"top wall: expected ((100, 10), (0, 4)), got {(pos, vel)}"


def test_corner():
    pos, vel = update((188, 88), (5, 5), BOUNDS, 10)
    assert pos == (190, 90) and vel == (-5, -5), f"in a corner both axes bounce: expected ((190, 90), (-5, -5)), got {(pos, vel)}"


def test_stays_inside():
    pos, vel = (100, 40), (7, 5)
    for _ in range(500):
        pos, vel = update(pos, vel, BOUNDS, 10)
        assert 10 <= pos[0] <= 190 and 10 <= pos[1] <= 90, f"the slime left the arena at {pos}"


def test_slime_rect():
    r = slime_rect((100, 50), 20)
    assert isinstance(r, pygame.Rect), "slime_rect should return a pygame.Rect"
    assert (r.x, r.y, r.width, r.height) == (80, 30, 40, 40), f"expected Rect(80, 30, 40, 40), got {r}"
```

## Hints
- Unpack everything at the start: `x, y = pos`, `vx, vy = vel`, `width, height = bounds`. Move first with `x += vx`, `y += vy`.
- Treat x and y separately: one `if/elif` block for the left/right walls, another for the top/bottom.
- On a hit, **snap** the position to the wall (`x = radius` or `x = width - radius`) and flip the velocity. `abs()` and `-abs()` make sure the slime never gets stuck inside the wall.
- Return both results as `return (x, y), (vx, vy)`.
- `pygame.Rect(left, top, width, height)` needs no running window.
