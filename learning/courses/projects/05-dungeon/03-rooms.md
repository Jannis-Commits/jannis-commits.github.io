---
title: Carving Rooms
type: code
runtime: any
check: tests
xp: 20
---
Time to carve some chambers. A **room** is a tuple `(x, y, w, h)`: the top-left corner and the size. Room `(3, 2, 4, 3)` covers columns 3 to 6 and rows 2 to 4. In code that is `range(x, x + w)` and `range(y, y + h)`.

Randomness comes from a **private generator**:

```python
import random

rng = random.Random(42)
print(rng.randint(1, 6))   # a number from 1 to 6 (both ends included!)
```

`random.Random(42)` always produces the same sequence, so the same seed rebuilds the same dungeon. That is also how we can test it.

The recipe for placing rooms is "**try and check**": pick a random room, throw it away if it overlaps a room we already have, otherwise keep it. We stop at `max_rooms` rooms or after `max_tries` attempts, because on a crowded map we might never find space.

Two rooms **overlap** unless one lies completely to the left, right, above or below the other. We want a wall of at least one cell between rooms, so rooms that merely *touch* count as overlapping too. With `(x, y, w, h)`, room `a` is entirely left of `b` when `ax + aw < bx`.

## Task

Starter code from the last milestone is below, plus a ready-made `build_map` that carves rooms (we will upgrade it next milestone). Write three functions:

1. `rooms_overlap(a, b)` returns `True` if the two rooms share a cell **or touch**, else `False`.
2. `carve_room(grid, room)` sets every cell inside the room to `FLOOR`.
3. `generate_rooms(width, height, max_rooms, seed, max_tries=100)` returns a list of rooms. Use `rng = random.Random(seed)`. In each attempt draw, in this order: width `w` with `rng.randint(4, 9)`, height `h` with `rng.randint(3, 5)`, then `x = rng.randint(1, width - w - 1)` and `y = rng.randint(1, height - h - 1)`. That keeps a wall border around the map. Keep the room only if it overlaps none of the rooms you already have. Stop when you have `max_rooms` rooms.

Assume the map is at least 12 wide and 8 tall.

```python starter
import random

WALL = "#"
FLOOR = " "

def make_grid(width, height):
    """Return a grid with `height` rows and `width` columns, every cell WALL."""
    return [[WALL] * width for _ in range(height)]

def rooms_overlap(a, b):
    """True if the rooms share a cell or touch (no wall between them)."""
    # TODO: rooms are (x, y, width, height). They are apart if one lies
    # completely left, right, above or below the other with a wall gap.
    pass

def carve_room(grid, room):
    """Turn every cell inside the room into FLOOR."""
    # TODO: two nested loops, remember grid[row][col]
    pass

def generate_rooms(width, height, max_rooms, seed, max_tries=100):
    """Try to place up to max_rooms non-overlapping rooms. Return them as a list."""
    # TODO: rng = random.Random(seed), then up to max_tries attempts:
    #       random size, random position, keep the room if it overlaps no other
    pass

def build_map(width, height, max_rooms, seed):
    """Make a grid, carve the rooms. Return (grid, rooms)."""
    grid = make_grid(width, height)
    rooms = generate_rooms(width, height, max_rooms, seed)
    for room in rooms:
        carve_room(grid, room)
    return grid, rooms

grid, rooms = build_map(40, 20, 6, 3)
print(len(rooms), "rooms:", rooms)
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

def build_map(width, height, max_rooms, seed):
    """Make a grid, carve the rooms. Return (grid, rooms)."""
    grid = make_grid(width, height)
    rooms = generate_rooms(width, height, max_rooms, seed)
    for room in rooms:
        carve_room(grid, room)
    return grid, rooms

grid, rooms = build_map(40, 20, 6, 3)
print(len(rooms), "rooms:", rooms)
for row in grid:
    print("".join(row))
```

```python tests
def test_overlap_true():
    a = (2, 2, 4, 3)
    assert rooms_overlap(a, a) is True, "A room overlaps itself"
    assert rooms_overlap(a, (4, 3, 4, 3)) is True, "(2, 2, 4, 3) and (4, 3, 4, 3) share cells, so they overlap"
    assert rooms_overlap(a, (3, 3, 1, 1)) is True, "A room inside another room overlaps it"
    assert rooms_overlap(a, (6, 2, 4, 3)) is True, "Rooms that touch side by side (no wall between) count as overlapping"
    assert rooms_overlap(a, (2, 5, 4, 3)) is True, "Rooms that touch top to bottom count as overlapping"


def test_overlap_false():
    a = (2, 2, 4, 3)
    assert rooms_overlap(a, (7, 2, 4, 3)) is False, "A one-cell wall gap between the rooms is fine: should be False"
    assert rooms_overlap(a, (12, 2, 4, 3)) is False, "Far apart on the x axis: should be False"
    assert rooms_overlap(a, (2, 6, 4, 3)) is False, "A one-row wall gap below: should be False"
    assert rooms_overlap(a, (7, 6, 3, 3)) is False, "Diagonally apart: should be False"


def test_overlap_symmetric():
    a, b = (2, 2, 4, 3), (5, 4, 5, 3)
    assert rooms_overlap(a, b) == rooms_overlap(b, a) == True, "rooms_overlap(a, b) and rooms_overlap(b, a) should agree"
    c, d = (1, 1, 4, 3), (20, 9, 5, 3)
    assert rooms_overlap(c, d) == rooms_overlap(d, c) == False, "rooms_overlap(c, d) and rooms_overlap(d, c) should agree"


def test_carve_room():
    g = make_grid(10, 6)
    carve_room(g, (2, 1, 4, 3))
    floor = sum(row.count(" ") for row in g)
    assert floor == 12, f"A 4 x 3 room should carve 12 floor cells, found {floor}"
    assert g[1][2] == " " and g[3][5] == " ", "The corners of the room (columns 2-5, rows 1-3) should be floor"
    assert g[1][1] == "#" and g[4][2] == "#" and g[1][6] == "#", "Cells outside the room must stay walls. Remember grid[y][x]: row first!"


def _check_rooms(rooms, width, height, max_rooms):
    assert isinstance(rooms, list), f"generate_rooms should return a list, got {rooms!r}"
    assert len(rooms) <= max_rooms, f"At most {max_rooms} rooms were allowed, got {len(rooms)}"
    for room in rooms:
        assert len(room) == 4, f"A room is (x, y, w, h), got {room!r}"
        x, y, w, h = room
        assert 4 <= w <= 9 and 3 <= h <= 5, f"Room {room} has a size outside 4-9 x 3-5"
        assert x >= 1 and y >= 1, f"Room {room} touches the top or left border (x and y must be at least 1)"
        assert x + w <= width - 1 and y + h <= height - 1, f"Room {room} sticks out of the {width} x {height} map or touches the border"
    for i, a in enumerate(rooms):
        for b in rooms[i + 1:]:
            assert not rooms_overlap(a, b), f"Rooms {a} and {b} overlap or touch"


def test_rooms_inside_and_apart():
    for seed in range(1, 16):
        rooms = generate_rooms(40, 20, 6, seed)
        _check_rooms(rooms, 40, 20, 6)


def test_rooms_count():
    for seed in range(1, 16):
        rooms = generate_rooms(40, 20, 6, seed)
        assert len(rooms) >= 4, f"seed {seed}: expected several rooms on a 40 x 20 map, got {len(rooms)}. Do you try up to max_tries times?"
    assert generate_rooms(40, 20, 0, 1) == [], "max_rooms=0 should give no rooms"
    rooms = generate_rooms(24, 12, 4, 5)
    _check_rooms(rooms, 24, 12, 4)
    assert len(rooms) >= 1, "A 24 x 12 map should fit at least one room"


def test_same_seed_same_rooms():
    assert generate_rooms(40, 20, 6, 99) == generate_rooms(40, 20, 6, 99), "The same seed must give the same rooms. Create the generator inside the function with random.Random(seed)"
    layouts = {tuple(generate_rooms(40, 20, 6, s)) for s in range(1, 9)}
    assert len(layouts) >= 4, "Different seeds should give different layouts"


def test_build_map():
    grid, rooms = build_map(40, 20, 6, 3)
    assert len(grid) == 20 and all(len(row) == 40 for row in grid), "The map should have 20 rows of 40 cells"
    area = sum(w * h for _, _, w, h in rooms)
    floor = sum(row.count(" ") for row in grid)
    assert floor == area, f"The carved floor should equal the total room area ({area}), found {floor}"
    assert grid[0] == ["#"] * 40 and all(row[0] == "#" and row[-1] == "#" for row in grid), "The map border must stay solid rock"


def test_demo_output():
    lines = OUTPUT.strip("\n").split("\n")
    assert len(lines) == 21, f"Expected the rooms line plus 20 map lines, got {len(lines)} lines"
```

## Hints
- Rooms are apart if `ax + aw < bx` (a left of b), `bx + bw < ax`, `ay + ah < by` or `by + bh < ay`. If none of these is true, the rooms overlap. So `return not (... or ... or ... or ...)`.
- `carve_room`: `for row in range(y, y + h):` and inside `for col in range(x, x + w):`, then `grid[row][col] = FLOOR`.
- `generate_rooms`: loop `for _ in range(max_tries)`, `break` when `len(rooms) == max_rooms`, build `room = (x, y, w, h)`, and append it only `if not any(rooms_overlap(room, other) for other in rooms)`.
