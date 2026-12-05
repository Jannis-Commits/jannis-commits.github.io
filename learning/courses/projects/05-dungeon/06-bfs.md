---
title: Breadth-First Search
type: code
runtime: any
check: tests
xp: 25
---
Now the real magic: **what is the shortest way from `E` to `T`?** We use **breadth-first search (BFS)**. Imagine pouring water at the entrance: it spreads one step in every direction, then another step, and so on. The first time the water touches `T`, it got there by the shortest route.

BFS needs three things:

- a **queue** of cells still to explore, oldest first. Python's `collections.deque` is a queue with fast `popleft()`;
- a **visited set**, so we never explore a cell twice (otherwise we loop forever);
- a **parent map**: for every cell we reach, we note which cell we came from. This lets us rebuild the route later.

```python
from collections import deque

queue = deque([start])          # cells waiting to be explored
parents = {start: None}         # start has no parent; also acts as our "visited" set
while queue:
    cell = queue.popleft()      # take the OLDEST cell: that is what makes it breadth-first
    for neighbour in neighbours_of(cell):
        if neighbour not in parents:     # not seen yet
            parents[neighbour] = cell    # remember where we came from
            queue.append(neighbour)
```

Cells are `(x, y)` tuples. The neighbours are the four steps `(1, 0)`, `(-1, 0)`, `(0, 1)`, `(0, -1)`. A neighbour is valid if it is **inside the grid** and **not a wall**. `E`, `T` and spaces are all walkable.

To get the path, start at the goal and follow `parents` backwards: goal, its parent, its parent's parent, ... until you reach `None`. Then reverse the list.

## Task

Add `from collections import deque` (already in the starter) and write four functions:

1. `find_char(grid, ch)` returns the `(x, y)` of the first cell equal to `ch`, or `None`.
2. `bfs(grid, start, goal)` runs the search and returns the **parents dict**. Only walk on cells that are not `WALL`, using the four straight directions (no diagonals). You may stop as soon as you take the goal off the queue.
3. `reconstruct_path(parents, goal)` returns the path as a list of `(x, y)` from the start to the goal, **both included**. If the goal is not in `parents`, return `None`.
4. `shortest_path(grid, start, goal)` combines `bfs` and `reconstruct_path`.

The program prints the map and the number of steps (the path has one more cell than steps).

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
    # TODO: enumerate() gives you the row number and the row together
    pass

def bfs(grid, start, goal):
    """Breadth-first search. Return the parents dict: cell -> the cell we came from."""
    queue = deque([start])
    parents = {start: None}
    # TODO: while the queue is not empty: take the oldest cell with popleft(),
    #       stop when it is the goal, otherwise look at its 4 neighbours.
    #       A neighbour is new if it is inside the grid, not a WALL and not in parents.
    return parents

def reconstruct_path(parents, goal):
    """Walk the parents back from goal to start. Return the path start..goal, or None."""
    # TODO: None if the goal was never reached; otherwise follow parents[cell]
    #       until you hit None, then reverse the list
    pass

def shortest_path(grid, start, goal):
    """Return the shortest path from start to goal as a list of (x, y), or None."""
    # TODO: run bfs, then reconstruct_path
    pass

grid, rooms = build_map(40, 20, 8, 7)
place_markers(grid, rooms)
start = find_char(grid, "E")
goal = find_char(grid, "T")
path = shortest_path(grid, start, goal)
print(render(grid))
print("From", start, "to", goal, "in", len(path) - 1, "steps")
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

grid, rooms = build_map(40, 20, 8, 7)
place_markers(grid, rooms)
start = find_char(grid, "E")
goal = find_char(grid, "T")
path = shortest_path(grid, start, goal)
print(render(grid))
print("From", start, "to", goal, "in", len(path) - 1, "steps")
```

```python tests
def _g(*lines):
    return [list(line) for line in lines]


def _dist(grid, start, goal):
    """Reference answer: spread layer by layer, count the layers."""
    seen = {start}
    frontier = [start]
    steps = 0
    while frontier:
        if goal in frontier:
            return steps
        nxt = []
        for x, y in frontier:
            for p in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                px, py = p
                if 0 <= py < len(grid) and 0 <= px < len(grid[0]) and grid[py][px] != "#" and p not in seen:
                    seen.add(p)
                    nxt.append(p)
        frontier = nxt
        steps += 1
    return None


def _check_path(grid, path, start, goal):
    assert isinstance(path, list) and path, f"The path should be a non-empty list, got {path!r}"
    assert path[0] == start, f"The path should start at {start}, it starts at {path[0]}"
    assert path[-1] == goal, f"The path should end at {goal}, it ends at {path[-1]}"
    for (x1, y1), (x2, y2) in zip(path, path[1:]):
        assert abs(x1 - x2) + abs(y1 - y2) == 1, f"Steps must be one cell up, down, left or right, but {(x1, y1)} -> {(x2, y2)} is not"
    for x, y in path:
        assert grid[y][x] != "#", f"The path walks through a wall at {(x, y)}"
    assert len(set(path)) == len(path), "The path visits a cell twice"


def test_find_char():
    g = _g("####", "#E #", "# T#", "####")
    assert find_char(g, "E") == (1, 1), "find_char(g, 'E') should be (1, 1): (x, y) = (column, row)"
    assert find_char(g, "T") == (2, 2), "find_char(g, 'T') should be (2, 2)"
    assert find_char(g, "X") is None, "find_char should return None when the character is not there"


def test_bfs_parents():
    g = _g("#######", "#E   T#", "#######")
    parents = bfs(g, (1, 1), (5, 1))
    assert isinstance(parents, dict), f"bfs should return a dict of parents, got {parents!r}"
    assert parents.get((1, 1), "missing") is None, "The start cell should be in parents with the value None"
    assert (5, 1) in parents, "The goal should be in parents when it can be reached"
    assert parents[(5, 1)] == (4, 1), "The parent of the goal in a straight corridor is the cell next to it"


def test_corridor():
    g = _g("#######", "#E   T#", "#######")
    path = shortest_path(g, (1, 1), (5, 1))
    assert path == [(1, 1), (2, 1), (3, 1), (4, 1), (5, 1)], f"Straight corridor: expected the 5 cells from (1, 1) to (5, 1), got {path}"


def test_detour():
    g = _g("#####",
           "#E#T#",
           "# # #",
           "#   #",
           "#####")
    path = shortest_path(g, (1, 1), (3, 1))
    _check_path(g, path, (1, 1), (3, 1))
    assert len(path) - 1 == 6, f"The only way is down, across and up: 6 steps, your path has {len(path) - 1}"


def test_shortcut_is_taken():
    g = _g("#######",
           "#E    #",
           "# ### #",
           "# #T# #",
           "#     #",
           "#######")
    path = shortest_path(g, (1, 1), (3, 3))
    _check_path(g, path, (1, 1), (3, 3))
    assert len(path) - 1 == 6, f"The shortest way has 6 steps, your path has {len(path) - 1}. BFS should always find the shortest route"


def test_unreachable():
    g = _g("#####", "#E#T#", "#####")
    assert shortest_path(g, (1, 1), (3, 1)) is None, "When a wall blocks the way there is no path: return None"
    assert reconstruct_path({(1, 1): None}, (3, 1)) is None, "reconstruct_path should return None when the goal is not in parents"


def test_start_is_goal():
    g = _g("###", "#E#", "###")
    assert shortest_path(g, (1, 1), (1, 1)) == [(1, 1)], "If start and goal are the same cell the path is just [start]"


def test_reconstruct_path():
    parents = {(0, 0): None, (1, 0): (0, 0), (1, 1): (1, 0), (2, 1): (1, 1)}
    assert reconstruct_path(parents, (2, 1)) == [(0, 0), (1, 0), (1, 1), (2, 1)], "reconstruct_path should return the cells from the start to the goal, in order"


def test_generated_dungeons():
    for seed in range(1, 13):
        grid, rooms = build_map(40, 20, 8, seed)
        place_markers(grid, rooms)
        start, goal = find_char(grid, "E"), find_char(grid, "T")
        path = shortest_path(grid, start, goal)
        _check_path(grid, path, start, goal)
        assert len(path) - 1 == _dist(grid, start, goal), f"seed {seed}: your path has {len(path) - 1} steps but the shortest has {_dist(grid, start, goal)}"


def test_demo_output():
    grid, rooms = build_map(40, 20, 8, 7)
    place_markers(grid, rooms)
    d = _dist(grid, find_char(grid, "E"), find_char(grid, "T"))
    assert f"in {d} steps" in OUTPUT, f"The program should print 'in {d} steps' at the end. Got: {OUTPUT.strip().splitlines()[-1:] }"
```

## Hints
- Neighbours: `for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)): nx, ny = x + dx, y + dy`. Inside the grid means `0 <= ny < len(grid) and 0 <= nx < len(grid[0])`. Check this **before** you look at `grid[ny][nx]`.
- Only queue a neighbour that is inside, `!= WALL` and `not in parents`. Then set `parents[(nx, ny)] = (x, y)` and `queue.append((nx, ny))`. Take cells out with `queue.popleft()`, not `pop()`.
- `reconstruct_path`: start with `cell = goal`, loop `while cell is not None:` append the cell and move to `parents[cell]`. At the end `path.reverse()`.
- `find_char`: `for y, row in enumerate(grid):` and `for x, cell in enumerate(row):`. Return `(x, y)`, not `(y, x)`.
