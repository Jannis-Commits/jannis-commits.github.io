---
title: "Moving Around"
type: code
runtime: any
check: tests
xp: 20
---

A map is no fun if you cannot walk through it. Time to give the game a **state**: everything that changes while the player plays.

For now the state is a small dict:

```python
state = {"room": "hall", "inventory": []}
```

`state["room"]` is the id of the room the player stands in. To find out where each exit leads, look it up twice: first the current room, then its `exits`:

```python
exits = ROOMS[state["room"]]["exits"]
if "north" in exits:
    state["room"] = exits["north"]
```

Notice that `move()` **changes the state dict itself**. Dicts are mutable, so the function does not need to return the new state: the caller's dict is updated in place. What it returns instead is the **text to show** the player.

Why a function that takes `state` as a parameter rather than a global variable? Because then we can test it with any state we like, and your finished game can have several runs without them interfering.

## Task

Write three functions:

1. `new_game()` returns a **new** state dict: `{"room": "hall", "inventory": []}`.
2. `look(state)` returns the description of the room the player is in (reuse `describe_room`).
3. `move(state, direction)` tries to walk through the exit called `direction`:
   - If the exit exists, update `state["room"]` and return the description of the new room.
   - If not, change nothing and return `You can't go that way.`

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


def new_game():
    # TODO 1: return a dict with "room" set to "hall" and "inventory" set to an empty list
    pass


def look(state):
    # TODO 2: return the description of the room the player is in (use describe_room and ROOMS)
    pass


def move(state, direction):
    # TODO 3: walk through the exit if there is one, otherwise return "You can't go that way."
    pass


if __name__ == "__main__":
    game = new_game()
    print(look(game))
    print()
    print(move(game, "north"))
    print()
    print(move(game, "up"))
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


def new_game():
    return {"room": "hall", "inventory": []}


def look(state):
    return describe_room(ROOMS[state["room"]])


def move(state, direction):
    exits = ROOMS[state["room"]]["exits"]
    if direction not in exits:
        return "You can't go that way."
    state["room"] = exits[direction]
    return look(state)


if __name__ == "__main__":
    game = new_game()
    print(look(game))
    print()
    print(move(game, "north"))
    print()
    print(move(game, "up"))
```

```python tests
def test_new_game_starts_in_the_hall():
    state = new_game()
    assert state["room"] == "hall", f'A new game starts in the "hall", not {state.get("room")!r}'
    assert state["inventory"] == [], "A new game starts with an empty inventory list"


def test_games_are_independent():
    a = new_game()
    b = new_game()
    a["inventory"].append("rock")
    assert b["inventory"] == [], "Every call to new_game() needs its own inventory list"


def test_look_describes_the_current_room():
    state = {"room": "library", "inventory": []}
    assert look(state) == describe_room(ROOMS["library"]), "look(state) should return describe_room() of the room the player is in"


def test_move_changes_the_room():
    state = new_game()
    move(state, "north")
    assert state["room"] == "crypt", f'Going north from the hall should lead to "crypt", but the room is {state["room"]!r}'


def test_move_returns_the_new_room():
    state = new_game()
    text = move(state, "north")
    assert text == describe_room(ROOMS["crypt"]), "move() should return the description of the room you arrive in"


def test_a_wall_blocks_the_way():
    state = new_game()
    text = move(state, "west")
    assert text == "You can't go that way.", f"Expected the message \"You can't go that way.\", got {text!r}"
    assert state["room"] == "hall", "You must stay in the hall when the exit does not exist"


def test_a_longer_walk():
    state = new_game()
    for direction in ["north", "east", "west", "west", "east", "south"]:
        move(state, direction)
    assert state["room"] == "hall", f"north, east, west, west, east, south leads back to the hall, but you ended in {state['room']!r}"


def test_unknown_direction_words():
    state = new_game()
    assert move(state, "sideways") == "You can't go that way.", "A direction that is not in the exits is just a wall"
```

## Hints
- `ROOMS[state["room"]]` is the dict of the current room. Its `"exits"` key holds the directions.
- Check `if direction not in exits:` first and return the wall message. Only after that change `state["room"]`.
- After moving, you can simply `return look(state)`.
