---
title: Drawing Shapes
type: code
runtime: pc
check: manual
gui: true
xp: 15
---
The `pygame.draw` module paints shapes onto a surface (such as your screen). The first argument is always the surface, the second the colour:

```python
pygame.draw.rect(screen, (150, 150, 160), (100, 150, 200, 120))       # (x, y, width, height)
pygame.draw.circle(screen, (255, 220, 60), (500, 70), 40)             # centre, radius
pygame.draw.line(screen, (255, 255, 255), (0, 300), (640, 300), 3)    # start, end, thickness
pygame.draw.polygon(screen, (180, 40, 40), [(90, 150), (200, 80), (310, 150)])   # a list of corner points
```

Remember that `y` grows **downward**. Shapes are drawn in the order you write them, and later shapes paint over earlier ones. So draw the background first, the foreground last.

A tip for tidy code: put the drawing in its own function `draw(screen)` and call it every frame.

## Task

Draw a small castle scene in `draw(screen)`:

1. a **grey rectangle** for the castle wall,
2. a **red triangle** (use `pygame.draw.polygon`) for the roof,
3. a **yellow circle** for the sun in the sky,
4. a **green line or rectangle** for the ground.

The background is already painted blue. Press **Run**, admire your castle, close the window and click **It works!**.

```python starter
import pygame


def draw(screen):
    screen.fill((90, 150, 230))          # sky
    # Draw the ground, the castle wall, the roof and the sun here


def main():
    pygame.init()
    screen = pygame.display.set_mode((640, 360))
    pygame.display.set_caption("Castle")
    running = True
    while running:
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                running = False
        draw(screen)
        pygame.display.flip()
    pygame.quit()


if __name__ == "__main__":
    main()
```

```python solution
import pygame


def draw(screen):
    screen.fill((90, 150, 230))          # sky
    pygame.draw.rect(screen, (60, 160, 70), (0, 280, 640, 80))              # ground
    pygame.draw.rect(screen, (150, 150, 160), (220, 160, 200, 130))         # wall
    pygame.draw.polygon(screen, (180, 40, 40), [(200, 160), (320, 80), (440, 160)])   # roof
    pygame.draw.circle(screen, (255, 220, 60), (540, 70), 40)               # sun


def main():
    pygame.init()
    screen = pygame.display.set_mode((640, 360))
    pygame.display.set_caption("Castle")
    running = True
    while running:
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                running = False
        draw(screen)
        pygame.display.flip()
    pygame.quit()


if __name__ == "__main__":
    main()
```

## Hints
- `pygame.draw.rect(screen, (150, 150, 160), (220, 160, 200, 130))` gives a grey wall. The last tuple is `(x, y, width, height)`.
- A triangle is a polygon with three corner points, e.g. `[(200, 160), (320, 80), (440, 160)]`.
- Draw order matters: a roof drawn before the wall could be covered by it.
