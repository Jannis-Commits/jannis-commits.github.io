---
title: Setting Up Pygame
type: reading
runtime: pc
xp: 5
---
Welcome to the game forge! In this course you will build real games with **pygame**, a library for 2D graphics, sound and input. Every classic you can think of (platformers, shooters, puzzle games) can be made with it.

## Why the PC server?

A game needs a **window**, and a web page cannot open a window on your computer. So this course needs the **PyQuest PC server**:

1. Start it on your PC with `server/start.bat` (Windows) or `server/start.sh` (Mac/Linux). The first start installs the packages (`pygame-ce` and others) into a private virtual environment.
2. Open `http://127.0.0.1:8765/` in the browser on that PC. (From an iPad you can open the PC's address with `--lan`, but **the game window always appears on the PC**, not on the iPad.)

Online, on the GitHub Pages site, you can read these lessons, but Run and Submit stay disabled.

> The package is called **pygame-ce** (Community Edition, the actively developed fork), but you still `import pygame`. The code is the same as in old pygame tutorials.

## How a game works

Every game, from Pong to the biggest adventures, repeats the same cycle many times per second. This is the **game loop**:

1. **Handle events**: did the player press a key or close the window?
2. **Update**: move things, apply the rules.
3. **Draw**: paint the new picture on the screen.

Then it starts over, usually 60 times per second.

## One rule for all game lessons

The part that actually starts the game goes inside a guard:

```python
if __name__ == "__main__":
    main()
```

That is how PyQuest can load your file to **test your logic functions** without popping up a window. When you press **Run**, the window opens on the PC. Press **Submit** to check the logic, or, for purely visual lessons, click **It works!** once you see what you wanted.

Ready? Let's open a window.
