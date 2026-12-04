---
title: Setting Up Ursina
type: reading
runtime: pc
xp: 5
---
Time to leave the flat world behind. **Ursina** is a Python engine for 3D (and 2D) games. It sits on top of the powerful Panda3D engine, but hides the hard parts, so a spinning cube takes only a few lines.

## Why the PC server?

3D needs a real window with a graphics card behind it, and a web page cannot give you that. So this course needs the **PyQuest PC server**:

1. Start it on your PC with `server/start.bat` (Windows) or `server/start.sh` (Mac/Linux). The first start installs `ursina` into a private virtual environment, which can take a minute.
2. Open `http://127.0.0.1:8765/` in the browser **on that PC**. From an iPad you can use the PC's address (with `--lan`), but **the game window always opens on the PC**.

Online, on the GitHub Pages site, you can read these lessons, but Run and Submit stay disabled.

## The shape of every Ursina program

```python
from ursina import *

def main():
    app = Ursina()                              # creates the window
    Entity(model="cube", color=color.orange)    # a thing in the world
    app.run()                                   # starts the game loop (blocks until the window closes)

if __name__ == "__main__":
    main()
```

- **`Ursina()`** opens the window and boots the engine. You only create it once.
- **`Entity`** is the building block of everything: cubes, spheres, the player, the ground. An entity has a `model` (its shape), a `color`, and a place in space: `position`, `rotation` and `scale`, each with `x`, `y`, `z`.
- **`app.run()`** runs the game loop, which updates and draws everything every frame.

In 3D, `x` is right, `y` is **up** and `z` is forward (away from you).

## The one rule for these lessons

Starting the game (`Ursina()` and `app.run()`) always goes inside `if __name__ == "__main__":` (or in a `main()` that is called from there). That way PyQuest can load your file to **test your logic functions** without opening a window. Press **Run** to see the window. Press **Submit** to run the checks, or, for visual lessons, click **It works!** after you have seen it work.

Time to build a cube.
