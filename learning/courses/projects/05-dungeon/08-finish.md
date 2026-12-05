---
title: Finish the Project
type: code
runtime: any
check: tests
xp: 90
boss: true
---
The dungeon is almost done: every piece works. Now we **package it** so that anyone can summon a dungeon with a single call, and add the safety net a real program needs.

A good function hides the details:

```python
text = generate_dungeon(40, 20, 8, 2024)
print(text)
```

That is the whole interface. Inside, `generate_dungeon` does the steps you wrote: build the map, place `E` and `T`, search, mark the path, render. Everything stays tidy, because each helper does exactly one job.

A real function also protects itself. On a tiny map the room generator may fail to place two rooms, and then there is no second room for the treasure. Instead of crashing with a confusing `IndexError`, we raise a clear error:

```python
if len(rooms) < 2:
    raise ValueError("Not enough rooms for an entrance and a treasure")
```

Finally, `path_steps` reads the answer **back out of the text**: the path has one dot for every cell strictly between `E` and `T`, so the number of steps is the dot count plus one. `str.count` does that: `"..#.".count(".")` is `3`.

## Task

Finish the dungeon:

1. `generate_dungeon(width, height, max_rooms, seed)` returns the final map as a string, with `E`, `T` and the shortest path drawn as `.`. If fewer than 2 rooms were placed, raise a `ValueError`.
2. `path_steps(text)` returns the number of steps from `E` to `T` in a rendered map (the number of dots plus 1).
3. The program at the bottom should print the dungeon for seed `2024` (40 x 20, up to 8 rooms) and then the line `Steps from E to T: N`.

All the helpers you wrote are in the starter. Use them!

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
    for x, y in path:
        if grid[y][x] not in ("E", "T"):
            grid[y][x] = "."

def generate_dungeon(width, height, max_rooms, seed):
    """Build a complete dungeon and return it as a string (path included).

    Raise a ValueError if fewer than 2 rooms could be placed.
    """
    # TODO: build_map, place_markers, find E and T, shortest_path, mark_path, render
    pass

def path_steps(text):
    """Return how many steps the path from E to T takes (dots + 1)."""
    # TODO: the path has one "." for every cell between E and T
    pass

# TODO: print the dungeon for seed 2024, then the steps line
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

def generate_dungeon(width, height, max_rooms, seed):
    """Build a complete dungeon and return it as a string (path included)."""
    grid, rooms = build_map(width, height, max_rooms, seed)
    if len(rooms) < 2:
        raise ValueError("Not enough rooms for an entrance and a treasure")
    place_markers(grid, rooms)
    start = find_char(grid, "E")
    goal = find_char(grid, "T")
    mark_path(grid, shortest_path(grid, start, goal))
    return render(grid)

def path_steps(text):
    """Return how many steps the path from E to T takes (dots + 1)."""
    return text.count(".") + 1

dungeon = generate_dungeon(40, 20, 8, 2024)
print(dungeon)
print("Steps from E to T:", path_steps(dungeon))
```

```python tests
def _dist(lines, start, goal, walkable):
    frontier, seen, steps = [start], {start}, 0
    while frontier:
        if goal in frontier:
            return steps
        nxt = []
        for x, y in frontier:
            for p in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                px, py = p
                if 0 <= py < len(lines) and 0 <= px < len(lines[0]) and lines[py][px] in walkable and p not in seen:
                    seen.add(p)
                    nxt.append(p)
        frontier = nxt
        steps += 1
    return None


def _find(lines, ch):
    for y, line in enumerate(lines):
        if ch in line:
            return (line.index(ch), y)
    return None


def _check_dungeon(text, width, height, label):
    assert isinstance(text, str), f"{label}: generate_dungeon should return a string, got {text!r}"
    lines = text.split("\n")
    assert len(lines) == height and all(len(l) == width for l in lines), f"{label}: the map should be {width} x {height}"
    assert set("".join(lines)) <= set("# ET."), f"{label}: unexpected characters in the map: {set(''.join(lines)) - set('# ET.')}"
    joined = "".join(lines)
    assert joined.count("E") == 1 and joined.count("T") == 1, f"{label}: exactly one E and one T are needed"
    assert lines[0] == "#" * width and lines[-1] == "#" * width, f"{label}: the border must stay rock"
    assert all(l[0] == "#" and l[-1] == "#" for l in lines), f"{label}: the border must stay rock"
    start, goal = _find(lines, "E"), _find(lines, "T")
    shortest = _dist(lines, start, goal, " .ET")
    assert shortest is not None, f"{label}: no way from E to T"
    dots = joined.count(".")
    assert dots == shortest - 1, f"{label}: the shortest route is {shortest} steps, so {shortest - 1} dots are expected, found {dots}"
    assert _dist(lines, start, goal, ".ET") == shortest, f"{label}: the dots must form an unbroken trail from E to T"
    return shortest


def test_dungeons_are_valid():
    for seed in range(1, 13):
        _check_dungeon(generate_dungeon(40, 20, 8, seed), 40, 20, f"seed {seed}")


def test_other_sizes():
    for seed in (1, 2, 3):
        _check_dungeon(generate_dungeon(30, 15, 5, seed), 30, 15, f"30 x 15, seed {seed}")
    _check_dungeon(generate_dungeon(25, 25, 6, 8), 25, 25, "25 x 25")


def test_same_seed_same_dungeon():
    assert generate_dungeon(40, 20, 8, 5) == generate_dungeon(40, 20, 8, 5), "The same seed must always produce the same dungeon"
    maps = {generate_dungeon(40, 20, 8, s) for s in range(1, 6)}
    assert len(maps) >= 4, "Different seeds should give different dungeons"


def test_too_few_rooms():
    try:
        generate_dungeon(40, 20, 1, 3)
    except ValueError:
        pass
    else:
        raise AssertionError("With max_rooms=1 there is no place for both E and T: generate_dungeon should raise a ValueError")


def test_path_steps():
    assert path_steps("#E.T#") == 2, "'#E.T#' has one dot, so the path is 2 steps"
    assert path_steps("#ET#") == 1, "E right next to T is 1 step"
    assert path_steps("E....\n#..T#") == 7, "6 dots mean 7 steps"
    for seed in (1, 2, 3):
        text = generate_dungeon(40, 20, 8, seed)
        lines = text.split("\n")
        expected = _dist(lines, _find(lines, "E"), _find(lines, "T"), " .ET")
        assert path_steps(text) == expected, f"seed {seed}: path_steps should be {expected}, got {path_steps(text)}"


def test_program_output():
    text = generate_dungeon(40, 20, 8, 2024)
    assert text in OUTPUT, "The program should print the dungeon for generate_dungeon(40, 20, 8, 2024)"
    steps = path_steps(text)
    assert f"Steps from E to T: {steps}" in OUTPUT, f"The program should print 'Steps from E to T: {steps}'"
```

## Hints
- `generate_dungeon`: `grid, rooms = build_map(...)`, check `len(rooms) < 2` and raise `ValueError(...)`, then `place_markers`, `find_char` twice, `mark_path(grid, shortest_path(grid, start, goal))` and `return render(grid)`.
- `path_steps(text)` is a one-liner: `return text.count(".") + 1`.
- For the printed output: `dungeon = generate_dungeon(40, 20, 8, 2024)`, `print(dungeon)`, then `print("Steps from E to T:", path_steps(dungeon))`.
