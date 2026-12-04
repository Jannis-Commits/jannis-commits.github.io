---
title: Open a Window
type: code
runtime: pc
check: manual
xp: 25
gui: true
---
Opens a pygame window (PC only).

## Task
Create a 400x300 window.

```python starter
import pygame
pygame.init()
```

```python solution
import pygame

pygame.init()

def main():
    screen = pygame.display.set_mode((400, 300))
    pygame.display.flip()

if __name__ == "__main__":
    main()
```

## Hints
- `pygame.display.set_mode((w, h))`
