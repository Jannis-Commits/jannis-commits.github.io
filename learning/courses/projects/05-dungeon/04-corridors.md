---
title: Digging Corridors
type: code
runtime: any
check: tests
xp: 20
---
Rooms floating in rock are no use: a hero needs **corridors**. The classic trick is to walk from the centre of one room to the centre of the next in an **L shape**: first sideways, then up or down.

```text
  +----+
  | A--+------+      A's centre goes right along its row
  +----+      |      until it is above/below B's centre,
              |      then up or down the column.
          +---+--+
          |   B  |
          +------+
```

The centre of a room `(x, y, w, h)` is `(x + w // 2, y + h // 2)`. The `//` is integer division, so we get whole cells.

A tunnel is just a run of cells set to `FLOOR`. A horizontal tunnel stays on one row `y` and visits columns from `x1` to `x2`. The ends may be given in either order, so use `range(min(x1, x2), max(x1, x2) + 1)`: `min` and `max` sort them for you, and the `+ 1` includes the last cell.

Tunnels pass through other rooms and cross each other. That is fine, it makes the dungeon feel like a maze.

## Task

Add these functions (the room code from before is already in the starter):

1. `center(room)` returns the `(x, y)` centre of a room.
2. `carve_h(grid, y, x1, x2)` carves a horizontal tunnel on row `y`, columns `x1` to `x2` (inclusive, either order).
3. `carve_v(grid, x, y1, y2)` carves a vertical tunnel on column `x`, rows `y1` to `y2`.
4. `connect_rooms(grid, a, b)` carves an L-shaped corridor from the centre of room `a` to the centre of room `b`: **horizontal first** along the row of `a`'s centre, then **vertical** along the column of `b`'s centre.
5. In `build_map`, connect every room to the next one in the list (rooms 0 and 1, then 1 and 2, and so on). `zip(rooms, rooms[1:])` gives those pairs.

Afterwards, every floor cell must be reachable from the first room.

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
    # TODO
    pass

def carve_h(grid, y, x1, x2):
    """Dig a horizontal tunnel on row y between columns x1 and x2 (either order)."""
    # TODO: min() and max() make the order of x1 and x2 not matter
    pass

def carve_v(grid, x, y1, y2):
    """Dig a vertical tunnel on column x between rows y1 and y2 (either order)."""
    # TODO
    pass

def connect_rooms(grid, a, b):
    """Dig an L-shaped corridor from the centre of room a to the centre of room b."""
    # TODO: first go horizontally along a's row, then vertically along b's column
    pass

def build_map(width, height, max_rooms, seed):
    """Make a grid, carve the rooms and connect them. Return (grid, rooms)."""
    grid = make_grid(width, height)
    rooms = generate_rooms(width, height, max_rooms, seed)
    for room in rooms:
        carve_room(grid, room)
    # TODO: dig a corridor between each room and the next one
    return grid, rooms

grid, rooms = build_map(40, 20, 6, 3)
for row in grid:
    print("".join(row))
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

grid, rooms = build_map(40, 20, 6, 3)
for row in grid:
    print("".join(row))
```

```python tests
def _floor(grid):
    return {(x, y) for y, row in enumerate(grid) for x, cell in enumerate(row) if cell != "#"}


def _reach(grid, start):
    seen = {start}
    todo = [start]
    while todo:
        x, y = todo.pop()
        for p in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if p not in seen and p in _floor_set:
                seen.add(p)
                todo.append(p)
    return seen


def test_center():
    assert center((2, 3, 5, 4)) == (4, 5), "center((2, 3, 5, 4)) should be (4, 5): (x + w // 2, y + h // 2)"
    assert center((1, 1, 4, 3)) == (3, 2), "center((1, 1, 4, 3)) should be (3, 2)"
    assert center((10, 7, 9, 5)) == (14, 9), "center((10, 7, 9, 5)) should be (14, 9)"


def test_carve_h():
    g = make_grid(10, 5)
    carve_h(g, 2, 1, 6)
    assert [x for x in range(10) if g[2][x] == " "] == [1, 2, 3, 4, 5, 6], "carve_h(g, 2, 1, 6) should carve columns 1 to 6 (both ends) of row 2"
    assert sum(row.count(" ") for row in g) == 6, "carve_h should only touch the cells of that one row"
    g = make_grid(10, 5)
    carve_h(g, 3, 8, 2)
    assert [x for x in range(10) if g[3][x] == " "] == [2, 3, 4, 5, 6, 7, 8], "carve_h(g, 3, 8, 2) should also work when x1 is bigger than x2"


def test_carve_v():
    g = make_grid(6, 10)
    carve_v(g, 4, 2, 7)
    assert [y for y in range(10) if g[y][4] == " "] == [2, 3, 4, 5, 6, 7], "carve_v(g, 4, 2, 7) should carve rows 2 to 7 (both ends) of column 4"
    g = make_grid(6, 10)
    carve_v(g, 1, 8, 3)
    assert [y for y in range(10) if g[y][1] == " "] == [3, 4, 5, 6, 7, 8], "carve_v(g, 1, 8, 3) should also work when y1 is bigger than y2"


def test_connect_rooms_shape():
    g = make_grid(20, 10)
    a, b = (1, 1, 4, 3), (10, 5, 5, 3)      # centres (3, 2) and (12, 6)
    connect_rooms(g, a, b)
    expected = {(x, 2) for x in range(3, 13)} | {(12, y) for y in range(2, 7)}
    assert _floor(g) == expected, "From (3, 2) to (12, 6) the corridor should go right along row 2 to column 12, then down column 12 to row 6 (14 cells)"


def test_connect_rooms_reverse():
    g = make_grid(20, 10)
    a, b = (1, 1, 4, 3), (10, 5, 5, 3)
    connect_rooms(g, b, a)
    expected = {(x, 6) for x in range(3, 13)} | {(3, y) for y in range(2, 7)}
    assert _floor(g) == expected, "From (12, 6) to (3, 2) go horizontally along row 6 to column 3, then vertically along column 3 up to row 2"


def test_map_is_connected():
    global _floor_set
    for seed in range(1, 16):
        grid, rooms = build_map(40, 20, 8, seed)
        _floor_set = _floor(grid)
        start = center(rooms[0])
        assert start in _floor_set, f"seed {seed}: the first room's centre should be floor"
        reached = _reach(grid, start)
        assert reached == _floor_set, f"seed {seed}: {len(_floor_set) - len(reached)} floor cells cannot be reached from the first room. Did build_map connect every room to the next?"


def test_border_stays_rock():
    for seed in (1, 2, 3):
        grid, _ = build_map(40, 20, 8, seed)
        assert grid[0] == ["#"] * 40 and grid[-1] == ["#"] * 40, f"seed {seed}: the top and bottom rows must stay rock"
        assert all(row[0] == "#" and row[-1] == "#" for row in grid), f"seed {seed}: the left and right columns must stay rock"


def test_demo_output():
    lines = OUTPUT.strip("\n").split("\n")
    assert len(lines) == 20, f"The program should print 20 map lines, got {len(lines)}"
```

## Hints
- `center` is one line: `x, y, w, h = room` then `return (x + w // 2, y + h // 2)`.
- `carve_h`: `for x in range(min(x1, x2), max(x1, x2) + 1): grid[y][x] = FLOOR`. `carve_v` is the same with the roles of x and y swapped.
- `connect_rooms`: get `(x1, y1) = center(a)` and `(x2, y2) = center(b)`. Then `carve_h(grid, y1, x1, x2)` and `carve_v(grid, x2, y1, y2)`. The vertical part uses b's column, so the two tunnels meet in the corner.
- In `build_map`: `for a, b in zip(rooms, rooms[1:]): connect_rooms(grid, a, b)`.
