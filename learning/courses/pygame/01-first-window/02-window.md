---
title: Opening a Window
type: code
runtime: pc
check: manual
gui: true
xp: 15
---
Every pygame program starts the same way:

```python
import pygame

pygame.init()                                   # wake up pygame
screen = pygame.display.set_mode((640, 360))    # a window, width x height in pixels
pygame.display.set_caption("My Game")           # title bar text

screen.fill((20, 20, 60))                       # paint it: (red, green, blue), each 0-255
pygame.display.flip()                           # show what we painted
```

Colours are **RGB tuples**: `(255, 0, 0)` is red, `(0, 0, 0)` is black, `(255, 255, 255)` is white, and `(20, 20, 60)` is a deep night blue.

The window would flash and vanish immediately, so a program needs a loop that keeps it alive until the player closes it. Inside, `pygame.event.get()` lists everything that happened, and the `QUIT` event means that the close button was pressed:

```python
running = True
while running:
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False
```

## Task

Complete `main()` so that it:

1. creates a **640 x 360** window,
2. sets the caption to `"My First Window"`,
3. fills the window with a colour of your choice (not black), every frame,
4. calls `pygame.display.flip()` every frame.

Press **Run**: a window opens on your PC. Close it with the window's X when you are done, then click **It works!**.

```python starter
import pygame


def main():
    pygame.init()
    # 1. create the window with pygame.display.set_mode(...)
    # 2. set the caption

    running = True
    while running:
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                running = False
        # 3. fill the screen with a colour
        # 4. pygame.display.flip()

    pygame.quit()


if __name__ == "__main__":
    main()
```

```python solution
import pygame


def main():
    pygame.init()
    screen = pygame.display.set_mode((640, 360))
    pygame.display.set_caption("My First Window")

    running = True
    while running:
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                running = False
        screen.fill((20, 20, 60))
        pygame.display.flip()

    pygame.quit()


if __name__ == "__main__":
    main()
```

## Hints
- `screen = pygame.display.set_mode((640, 360))`: note the **double brackets**, because the size is one tuple.
- `pygame.display.set_caption("My First Window")` sets the title.
- Inside the `while` loop, `screen.fill((r, g, b))` followed by `pygame.display.flip()`.
- If nothing happens when you press Run, make sure the PyQuest PC server is running and the window is not hidden behind the browser.
