---
title: Drawing the Map
type: code
runtime: any
check: tests
xp: 20
---
So far we print the map row by row in a loop. A better design: a function that **returns the whole map as one string**. Strings are easy to test, save, print, or send to a friend.

Two string tools do all the work:

```python
row = ["#", " ", "#"]
print("".join(row))              # "# #"   joins the pieces with nothing between them

lines = ["###", "# #", "###"]
print("\n".join(lines))          # three lines separated by newline characters
```

A list comprehension can do both steps at once: `"\n".join("".join(row) for row in grid)`. Note that the result has **no newline at the very end**: `"\n".join` only puts it *between* the lines. `print()` adds the last one.

We also need a start and a goal. The **entrance `E`** goes at the centre of the first room, the **treasure `T`** at the centre of the last room. Because the corridors link the rooms in order, there is always a way from one to the other. These two letters replace a floor cell.

## Task

Add two functions:

1. `place_markers(grid, rooms)` puts `"E"` at the centre of `rooms[0]` and `"T"` at the centre of `rooms[-1]`. Change the grid in place.
2. `render(grid)` returns the grid as a single string: one line per row, joined by `"\n"`, with no extra newline at the end.

The program at the bottom builds a dungeon with seed 7, places the markers and prints the rendered map.

```python starter
import random

WALL = "#"
FLOOR = " "

def make_grid(width, height):
    """Return a grid with `height` rows and `width` columns, every cell WALL."""
    return [[WALL] * width for _ in range(height)]

def rooms_overlap(a, b):
    """True if the rooms share a cell or touch (no wall between them)."""
    ax, ay, aw, ah = a
    bx, by, bw, bh = b
    apart = ax + aw < bx or bx + bw < ax or ay + ah < by or by + bh < ay
    return not apart

def carve_room(grid, room):
    """Turn every cell inside the room into FLOOR."""
    x, y, w, h = room
    for row in range(y, y + h):
        for col in range(x, x + w):
            grid[row][col] = FLOOR

def generate_rooms(width, height, max_rooms, seed, max_tries=100):
    """Try to place up to max_rooms non-overlapping rooms. Return them as a list."""
    rng = random.Random(seed)
    rooms = []
    for _ in range(max_tries):
        if len(rooms) == max_rooms:
            break
        w = rng.randint(4, 9)
        h = rng.randint(3, 5)
        x = rng.randint(1, width - w - 1)
        y = rng.randint(1, height - h - 1)
        room = (x, y, w, h)
        if not any(rooms_overlap(room, other) for other in rooms):
            rooms.append(room)
    return rooms

def center(room):
    """Return the (x, y) centre of a room."""
    x, y, w, h = room
    return (x + w // 2, y + h // 2)

def carve_h(grid, y, x1, x2):
    """Dig a horizontal tunnel on row y between columns x1 and x2 (either order)."""
    for x in range(min(x1, x2), max(x1, x2) + 1):
        grid[y][x] = FLOOR

def carve_v(grid, x, y1, y2):
    """Dig a vertical tunnel on column x between rows y1 and y2 (either order)."""
    for y in range(min(y1, y2), max(y1, y2) + 1):
        grid[y][x] = FLOOR

def connect_rooms(grid, a, b):
    """Dig an L-shaped corridor from the centre of room a to the centre of room b."""
    x1, y1 = center(a)
    x2, y2 = center(b)
    carve_h(grid, y1, x1, x2)
    carve_v(grid, x2, y1, y2)

def build_map(width, height, max_rooms, seed):
    """Make a grid, carve the rooms and connect them. Return (grid, rooms)."""
    grid = make_grid(width, height)
    rooms = generate_rooms(width, height, max_rooms, seed)
    for room in rooms:
        carve_room(grid, room)
    for a, b in zip(rooms, rooms[1:]):
        connect_rooms(grid, a, b)
    return grid, rooms

def place_markers(grid, rooms):
    """Put the entrance E in the first room and the treasure T in the last."""
    # TODO: use center(); remember grid[y][x]
    pass

def render(grid):
    """Turn the grid into one string with a line per row."""
    # TODO: join each row into a line, then join the lines with "\n"
    pass

grid, rooms = build_map(40, 20, 8, 7)
place_markers(grid, rooms)
print(render(grid))
```

```python solution
import random

WALL = "#"
FLOOR = " "

def make_grid(width, height):
    """Return a grid with `height` rows and `width` columns, every cell WALL."""
    return [[WALL] * width for _ in range(height)]

def rooms_overlap(a, b):
    """True if the rooms share a cell or touch (no wall between them)."""
    ax, ay, aw, ah = a
    bx, by, bw, bh = b
    apart = ax + aw < bx or bx + bw < ax or ay + ah < by or by + bh < ay
    return not apart

def carve_room(grid, room):
    """Turn every cell inside the room into FLOOR."""
    x, y, w, h = room
    for row in range(y, y + h):
        for col in range(x, x + w):
            grid[row][col] = FLOOR

def generate_rooms(width, height, max_rooms, seed, max_tries=100):
    """Try to place up to max_rooms non-overlapping rooms. Return them as a list."""
    rng = random.Random(seed)
    rooms = []
    for _ in range(max_tries):
        if len(rooms) == max_rooms:
            break
        w = rng.randint(4, 9)
        h = rng.randint(3, 5)
        x = rng.randint(1, width - w - 1)
        y = rng.randint(1, height - h - 1)
        room = (x, y, w, h)
        if not any(rooms_overlap(room, other) for other in rooms):
            rooms.append(room)
    return rooms

def center(room):
    """Return the (x, y) centre of a room."""
    x, y, w, h = room
    return (x + w // 2, y + h // 2)

def carve_h(grid, y, x1, x2):
    """Dig a horizontal tunnel on row y between columns x1 and x2 (either order)."""
    for x in range(min(x1, x2), max(x1, x2) + 1):
        grid[y][x] = FLOOR

def carve_v(grid, x, y1, y2):
    """Dig a vertical tunnel on column x between rows y1 and y2 (either order)."""
    for y in range(min(y1, y2), max(y1, y2) + 1):
        grid[y][x] = FLOOR

def connect_rooms(grid, a, b):
    """Dig an L-shaped corridor from the centre of room a to the centre of room b."""
    x1, y1 = center(a)
    x2, y2 = center(b)
    carve_h(grid, y1, x1, x2)
    carve_v(grid, x2, y1, y2)

def build_map(width, height, max_rooms, seed):
    """Make a grid, carve the rooms and connect them. Return (grid, rooms)."""
    grid = make_grid(width, height)
    rooms = generate_rooms(width, height, max_rooms, seed)
    for room in rooms:
        carve_room(grid, room)
    for a, b in zip(rooms, rooms[1:]):
        connect_rooms(grid, a, b)
    return grid, rooms

def place_markers(grid, rooms):
    """Put the entrance E in the first room and the treasure T in the last."""
    ex, ey = center(rooms[0])
    tx, ty = center(rooms[-1])
    grid[ey][ex] = "E"
    grid[ty][tx] = "T"

def render(grid):
    """Turn the grid into one string with a line per row."""
    return "\n".join("".join(row) for row in grid)

grid, rooms = build_map(40, 20, 8, 7)
place_markers(grid, rooms)
print(render(grid))
```

```python tests
def test_render_small():
    text = render([["#", " ", "#"], ["E", "#", "T"]])
    assert isinstance(text, str), f"render should return a string, got {text!r}"
    assert text == "# #\nE#T", f"render should give '# #\\nE#T' for this grid, got {text!r}"


def test_render_no_trailing_newline():
    assert render([["#"]]) == "#", "A one-cell grid renders as just '#' (no newline at the end)"
    assert not render([["#", "#"], ["#", "#"]]).endswith("\n"), "Do not end the string with a newline: '\\n'.join puts it only between the lines"
    assert render([]) == "", "An empty grid renders as an empty string"


def test_render_keeps_grid():
    g = [["#", " "], [" ", "#"]]
    render(g)
    assert g == [["#", " "], [" ", "#"]], "render must only read the grid, not change it"


def test_markers():
    for seed in (1, 5, 9):
        grid, rooms = build_map(40, 20, 6, seed)
        place_markers(grid, rooms)
        ex, ey = center(rooms[0])
        tx, ty = center(rooms[-1])
        assert grid[ey][ex] == "E", f"seed {seed}: the E belongs at the centre of the first room {center(rooms[0])}"
        assert grid[ty][tx] == "T", f"seed {seed}: the T belongs at the centre of the last room {center(rooms[-1])}"
        flat = [c for row in grid for c in row]
        assert flat.count("E") == 1 and flat.count("T") == 1, f"seed {seed}: there should be exactly one E and one T"


def test_markers_only_change_two_cells():
    grid, rooms = build_map(40, 20, 6, 4)
    before = [row[:] for row in grid]
    place_markers(grid, rooms)
    diff = sum(1 for y in range(20) for x in range(40) if grid[y][x] != before[y][x])
    assert diff == 2, f"place_markers should change exactly 2 cells, it changed {diff}"


def test_demo_output():
    lines = OUTPUT.strip("\n").split("\n") if OUTPUT.strip() else []
    assert len(lines) == 20, f"The program should print the 20 map lines, got {len(lines)}"
    assert all(len(line) == 40 for line in lines), "Every printed line should be 40 characters wide"
    text = "".join(lines)
    assert text.count("E") == 1 and text.count("T") == 1, "The printed map should contain one E and one T"
```

## Hints
- `place_markers`: `ex, ey = center(rooms[0])`, then `grid[ey][ex] = "E"`. Row (y) comes first when indexing!
- `render` for one row: `"".join(row)`. For all rows: `"\n".join(...)`. A generator expression `"".join(row) for row in grid` works inside.
- If the map prints as one long line, you probably used `""` instead of `"\n"` for the outer join.
