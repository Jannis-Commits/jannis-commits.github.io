---
title: Marking the Path
type: code
runtime: any
check: tests
xp: 20
---
We found the route as a list of coordinates. Now we **draw** it. The path is a list of `(x, y)` tuples, and each one is a place in the grid, so one loop does it:

```python
for x, y in path:
    grid[y][x] = "."
```

Tuple unpacking in the `for` line splits each pair into `x` and `y`. Remember that the grid is indexed `grid[y][x]`.

There is one catch. The path starts **on** the entrance and ends **on** the treasure. If we blindly write a dot into every cell, the `E` and `T` vanish. So we skip any cell that is one of those two letters:

```python
if grid[y][x] not in ("E", "T"):
    grid[y][x] = "."
```

Why can we use `.` for the path when floor cells are spaces? Because the floor is a **space**, not a dot. Every `.` on the final map belongs to the shortest path, which makes the result easy to read and to test: the number of dots is always `steps - 1`.

## Task

Write `mark_path(grid, path)`. It writes `"."` into every cell of the path **except** the cells that hold `"E"` or `"T"`. It changes the grid in place.

Then the program at the bottom marks the path before printing the map. Make sure the output shows `E`, `T` and a trail of dots between them.

```python starter
import random
from collections import deque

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

def find_char(grid, ch):
    """Return the (x, y) of the first cell equal to ch, or None."""
    for y, row in enumerate(grid):
        for x, cell in enumerate(row):
            if cell == ch:
                return (x, y)
    return None

def bfs(grid, start, goal):
    """Breadth-first search. Return the parents dict: cell -> the cell we came from."""
    queue = deque([start])
    parents = {start: None}
    while queue:
        x, y = queue.popleft()
        if (x, y) == goal:
            break
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            inside = 0 <= ny < len(grid) and 0 <= nx < len(grid[0])
            if inside and grid[ny][nx] != WALL and (nx, ny) not in parents:
                parents[(nx, ny)] = (x, y)
                queue.append((nx, ny))
    return parents

def reconstruct_path(parents, goal):
    """Walk the parents back from goal to start. Return the path start..goal, or None."""
    if goal not in parents:
        return None
    path = []
    cell = goal
    while cell is not None:
        path.append(cell)
        cell = parents[cell]
    path.reverse()
    return path

def shortest_path(grid, start, goal):
    """Return the shortest path from start to goal as a list of (x, y), or None."""
    return reconstruct_path(bfs(grid, start, goal), goal)

def mark_path(grid, path):
    """Draw the path into the grid with ".", but keep the E and the T."""
    # TODO
    pass

grid, rooms = build_map(40, 20, 8, 7)
place_markers(grid, rooms)
start = find_char(grid, "E")
goal = find_char(grid, "T")
path = shortest_path(grid, start, goal)
mark_path(grid, path)
print(render(grid))
```

```python solution
import random
from collections import deque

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

def find_char(grid, ch):
    """Return the (x, y) of the first cell equal to ch, or None."""
    for y, row in enumerate(grid):
        for x, cell in enumerate(row):
            if cell == ch:
                return (x, y)
    return None

def bfs(grid, start, goal):
    """Breadth-first search. Return the parents dict: cell -> the cell we came from."""
    queue = deque([start])
    parents = {start: None}
    while queue:
        x, y = queue.popleft()
        if (x, y) == goal:
            break
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            inside = 0 <= ny < len(grid) and 0 <= nx < len(grid[0])
            if inside and grid[ny][nx] != WALL and (nx, ny) not in parents:
                parents[(nx, ny)] = (x, y)
                queue.append((nx, ny))
    return parents

def reconstruct_path(parents, goal):
    """Walk the parents back from goal to start. Return the path start..goal, or None."""
    if goal not in parents:
        return None
    path = []
    cell = goal
    while cell is not None:
        path.append(cell)
        cell = parents[cell]
    path.reverse()
    return path

def shortest_path(grid, start, goal):
    """Return the shortest path from start to goal as a list of (x, y), or None."""
    return reconstruct_path(bfs(grid, start, goal), goal)

def mark_path(grid, path):
    """Draw the path into the grid with ".", but keep the E and the T."""
    for x, y in path:
        if grid[y][x] not in ("E", "T"):
            grid[y][x] = "."

grid, rooms = build_map(40, 20, 8, 7)
place_markers(grid, rooms)
start = find_char(grid, "E")
goal = find_char(grid, "T")
path = shortest_path(grid, start, goal)
mark_path(grid, path)
print(render(grid))
```

```python tests
def _walk_distance(rows, start, goal, walkable):
    frontier, seen, steps = [start], {start}, 0
    while frontier:
        if goal in frontier:
            return steps
        nxt = []
        for x, y in frontier:
            for p in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                px, py = p
                if 0 <= py < len(rows) and 0 <= px < len(rows[0]) and rows[py][px] in walkable and p not in seen:
                    seen.add(p)
                    nxt.append(p)
        frontier = nxt
        steps += 1
    return None


def test_mark_small():
    g = [list("#####"), list("#E  #"), list("# # #"), list("# #T#"), list("#####")]
    path = [(1, 1), (2, 1), (3, 1), (3, 2), (3, 3)]
    mark_path(g, path)
    assert ["".join(r) for r in g] == ["#####", "#E..#", "# #.#", "# #T#", "#####"], f"Expected dots between E and T only, got {[''.join(r) for r in g]}"


def test_keeps_markers():
    g = [list("#E T#")]
    mark_path(g, [(1, 0), (2, 0), (3, 0)])
    assert "".join(g[0]) == "#E.T#", f"E and T must stay in place, got {''.join(g[0])!r}"


def test_only_path_cells_change():
    grid, rooms = build_map(40, 20, 8, 3)
    place_markers(grid, rooms)
    start, goal = find_char(grid, "E"), find_char(grid, "T")
    path = shortest_path(grid, start, goal)
    before = [row[:] for row in grid]
    mark_path(grid, path)
    dots = sum(row.count(".") for row in grid)
    assert dots == len(path) - 2, f"There should be {len(path) - 2} dots (the path without E and T), found {dots}"
    for y in range(20):
        for x in range(40):
            if (x, y) not in path:
                assert grid[y][x] == before[y][x], f"The cell {(x, y)} is not on the path but was changed"
    assert grid[start[1]][start[0]] == "E" and grid[goal[1]][goal[0]] == "T", "E and T must still be on the map"


def test_demo_output():
    lines = OUTPUT.strip("\n").split("\n")
    assert len(lines) == 20, f"The program should print the 20 map lines, got {len(lines)}"
    text = "".join(lines)
    assert text.count("E") == 1 and text.count("T") == 1, "The map should contain one E and one T"
    dots = text.count(".")
    assert dots > 0, "No path dots in the printed map. Did you call mark_path before render?"
    start = next((x, y) for y, l in enumerate(lines) for x, c in enumerate(l) if c == "E")
    goal = next((x, y) for y, l in enumerate(lines) for x, c in enumerate(l) if c == "T")
    d = _walk_distance(lines, start, goal, " .ET")
    assert dots == d - 1, f"The shortest route has {d} steps, so {d - 1} dots between E and T, but the map has {dots}"
    only_dots = _walk_distance(lines, start, goal, ".ET")
    assert only_dots == d, "The dots should form an unbroken trail from E to T"
```

## Hints
- Loop with tuple unpacking: `for x, y in path:`. Then the grid cell is `grid[y][x]`, row first.
- Skip the ends with `if grid[y][x] not in ("E", "T"):` before writing the dot.
- Do not return anything: `mark_path` changes the grid you pass in.
