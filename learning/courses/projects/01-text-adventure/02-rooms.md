---
title: "Mapping the Crypt"
type: code
runtime: any
check: tests
xp: 15
---

A text adventure lives and dies by its **map**. Before the player can walk anywhere, the crypt has to exist as data.

We store the map as a **dict of dicts**. The outer key is a short room id, and every room is a dict with its own details:

```python
ROOMS = {
    "hall": {
        "name": "The Entrance Hall",
        "description": "Cold air drifts through a cracked doorway.",
        "exits": {"north": "crypt"},
        "items": ["torch"],
    },
    # ...more rooms
}
```

The `exits` dict maps a **direction** to the **id** of the room behind it. So `ROOMS["hall"]["exits"]["north"]` gives `"crypt"`. The `items` list is for later; for now just keep it in the data.

To show a room to the player, we turn this data into text with a function. Remember: a function should **return** its result, and the caller decides whether to print it. That is what makes it testable.

`sorted()` on a dict gives its keys in alphabetical order, which is handy for listing exits.

## Task

The starter already has four rooms. Finish the map and write the first function:

1. Give the crypt a `"north"` exit that leads to `"vault"`.
2. Add a `"vault"` room: name `"The Vault"`, any description you like, `exits` of `{"south": "crypt"}` and no items (`[]`).
3. Write `describe_room(room)`. It **returns** three lines of text: the room's name, its description, and `Exits: ` followed by the exit directions in **alphabetical order**, separated by `, `. A room without exits says `Exits: none`.

For the entrance hall that gives:

```text
The Entrance Hall
Cold air drifts through a cracked doorway. Torches flicker on the walls.
Exits: north
```

```python starter
# The Lost Crypt

ROOMS = {
    "hall": {
        "name": "The Entrance Hall",
        "description": "Cold air drifts through a cracked doorway. Torches flicker on the walls.",
        "exits": {"north": "crypt"},
        "items": ["torch"],
    },
    "crypt": {
        "name": "The Crypt",
        "description": "Stone coffins line the walls. A heavy iron door stands to the north.",
        # TODO 1: add a "north" exit that leads to "vault"
        "exits": {"south": "hall", "east": "library", "west": "armory"},
        "items": [],
    },
    "library": {
        "name": "The Library",
        "description": "Dusty shelves sag under rotting books. Something glints in a hollow tome.",
        "exits": {"west": "crypt"},
        "items": ["key", "scroll"],
    },
    "armory": {
        "name": "The Armory",
        "description": "Rusty swords hang on racks, most of them beyond saving.",
        "exits": {"east": "crypt"},
        "items": ["sword"],
    },
    # TODO 2: add the "vault" room here (see the Task for its details)
}


def describe_room(room):
    # TODO 3: return the room's name, description and "Exits: ..." as three lines
    pass


if __name__ == "__main__":
    print(describe_room(ROOMS["hall"]))
    print()
    print(describe_room(ROOMS["crypt"]))
```

```python solution
# The Lost Crypt

ROOMS = {
    "hall": {
        "name": "The Entrance Hall",
        "description": "Cold air drifts through a cracked doorway. Torches flicker on the walls.",
        "exits": {"north": "crypt"},
        "items": ["torch"],
    },
    "crypt": {
        "name": "The Crypt",
        "description": "Stone coffins line the walls. A heavy iron door stands to the north.",
        "exits": {"south": "hall", "east": "library", "west": "armory", "north": "vault"},
        "items": [],
    },
    "library": {
        "name": "The Library",
        "description": "Dusty shelves sag under rotting books. Something glints in a hollow tome.",
        "exits": {"west": "crypt"},
        "items": ["key", "scroll"],
    },
    "armory": {
        "name": "The Armory",
        "description": "Rusty swords hang on racks, most of them beyond saving.",
        "exits": {"east": "crypt"},
        "items": ["sword"],
    },
    "vault": {
        "name": "The Vault",
        "description": "Gold glitters in the torchlight. The treasure of the crypt is yours!",
        "exits": {"south": "crypt"},
        "items": [],
    },
}


def describe_room(room):
    exits = ", ".join(sorted(room["exits"]))
    if exits == "":
        exits = "none"
    return f"{room['name']}\n{room['description']}\nExits: {exits}"


if __name__ == "__main__":
    print(describe_room(ROOMS["hall"]))
    print()
    print(describe_room(ROOMS["crypt"]))
```

```python tests
OPPOSITE = {"north": "south", "south": "north", "east": "west", "west": "east"}


def test_every_room_has_the_four_keys():
    for room_id, room in ROOMS.items():
        for key in ("name", "description", "exits", "items"):
            assert key in room, f"Room {room_id!r} is missing the key {key!r}"


def test_vault_room_exists():
    assert "vault" in ROOMS, 'ROOMS needs a "vault" room'
    vault = ROOMS["vault"]
    assert vault["name"] == "The Vault", f'The vault\'s name should be "The Vault", not {vault["name"]!r}'
    assert vault["exits"] == {"south": "crypt"}, 'The vault has one exit: {"south": "crypt"}'
    assert vault["items"] == [], "The vault starts with an empty items list"


def test_crypt_leads_north_to_the_vault():
    assert ROOMS["crypt"]["exits"].get("north") == "vault", 'The crypt needs the exit "north": "vault"'


def test_every_exit_leads_to_a_real_room():
    for room_id, room in ROOMS.items():
        for direction, target in room["exits"].items():
            assert target in ROOMS, f"{room_id!r}: the {direction} exit leads to {target!r}, which is not in ROOMS"


def test_exits_work_both_ways():
    for room_id, room in ROOMS.items():
        for direction, target in room["exits"].items():
            back = ROOMS[target]["exits"].get(OPPOSITE[direction])
            assert back == room_id, f"Going {direction} from {room_id!r} reaches {target!r}, but {target!r} has no {OPPOSITE[direction]} exit back"


def test_describe_room_returns_three_lines():
    room = {"name": "The Cellar", "description": "Barrels everywhere.", "exits": {"up": "hall", "east": "cave"}, "items": []}
    text = describe_room(room)
    assert isinstance(text, str), "describe_room should RETURN the text (use return, not print)"
    assert text == "The Cellar\nBarrels everywhere.\nExits: east, up", f"Expected the name, the description and 'Exits: east, up' on three lines, got {text!r}"


def test_exits_are_sorted():
    room = {"name": "X", "description": "Y", "exits": {"west": "a", "north": "b", "east": "c"}, "items": []}
    assert describe_room(room).splitlines()[2] == "Exits: east, north, west", "List the exits in alphabetical order, separated by comma and space"


def test_room_without_exits():
    room = {"name": "The Pit", "description": "No way out.", "exits": {}, "items": []}
    assert describe_room(room).splitlines()[2] == "Exits: none", 'A room without exits should say "Exits: none"'


def test_describe_a_real_room():
    lines = describe_room(ROOMS["crypt"]).splitlines()
    assert lines[0] == "The Crypt", f"The first line should be the room name, got {lines[0]!r}"
    assert lines[2] == "Exits: east, north, south, west", f"The crypt should list four exits, got {lines[2]!r}"
```

## Hints
- A new room is a new key in `ROOMS`: copy the shape of the other rooms (name, description, exits, items).
- `", ".join(sorted(room["exits"]))` turns the exit directions into `"east, north"`. Check for an empty result before you build the last line.
- Join the three lines with `\n` inside one f-string, or add them with `+`. Use `return`, do not `print`.
