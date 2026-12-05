---
title: "Items and Inventory"
type: code
runtime: any
check: tests
xp: 20
---

A crypt without treasure is just a cold cellar. Let's put things in it and let the player pick them up.

Every room already has an `items` list in `ROOMS`. But `ROOMS` is the **blueprint** of the dungeon: it should never change while someone plays. So each new game gets its own *copy* of the item lists, kept in the state:

```python
state["items"] = {"hall": ["torch"], "library": ["key", "scroll"], ...}
```

Copying matters. If you wrote `items[room_id] = room["items"]`, both names would point at the **same list**, and taking the key in one game would remove it from the blueprint for everyone. `list(room["items"])` makes a real copy.

Picking up an item is "remove from one list, append to another":

```python
here = state["items"][state["room"]]
here.remove("torch")
state["inventory"].append("torch")
```

`look()` should now also mention what lies in the room, so the player knows what to take.

## Task

Update `new_game()` and `look()`, and write two new functions:

1. `new_game()` adds an `"items"` dict to the state: one **copy** of each room's item list, keyed by room id.
2. `look(state)` adds a last line `You see: key, scroll` when the room still holds items (no extra line when it is empty).
3. `take(state, item)` moves the item from the room to `state["inventory"]` and returns `You take the <item>.` If the item is not in the room it returns `There is no <item> here.` and changes nothing.
4. `inventory_text(state)` returns `You are carrying: key, torch` (in the order they were picked up) or `You are carrying nothing.`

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
    # TODO 1: the state also needs an "items" dict: one list per room id, filled with a COPY of that room's items
    #         (use list(room["items"]) so that taking an item never changes ROOMS)
    return {"room": "hall", "inventory": []}


def look(state):
    text = describe_room(ROOMS[state["room"]])
    # TODO 2: if there are items in this room, add a line "You see: key, scroll" (a "\n" and the item names)
    return text


def move(state, direction):
    exits = ROOMS[state["room"]]["exits"]
    if direction not in exits:
        return "You can't go that way."
    state["room"] = exits[direction]
    return look(state)


def take(state, item):
    # TODO 3: move the item from the room's list to the inventory and return "You take the <item>."
    #         if the item is not here, return "There is no <item> here."
    pass


def inventory_text(state):
    # TODO 4: return "You are carrying: key, torch" or "You are carrying nothing."
    pass


if __name__ == "__main__":
    game = new_game()
    print(look(game))
    print(take(game, "torch"))
    print(take(game, "torch"))
    print(inventory_text(game))
    move(game, "north")
    move(game, "east")
    print(look(game))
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
    # every game gets its own copy of the items, so ROOMS itself is never changed
    items = {}
    for room_id, room in ROOMS.items():
        items[room_id] = list(room["items"])
    return {"room": "hall", "inventory": [], "items": items}


def look(state):
    text = describe_room(ROOMS[state["room"]])
    here = state["items"][state["room"]]
    if here:
        text += "\nYou see: " + ", ".join(here)
    return text


def move(state, direction):
    exits = ROOMS[state["room"]]["exits"]
    if direction not in exits:
        return "You can't go that way."
    state["room"] = exits[direction]
    return look(state)


def take(state, item):
    here = state["items"][state["room"]]
    if item not in here:
        return f"There is no {item} here."
    here.remove(item)
    state["inventory"].append(item)
    return f"You take the {item}."


def inventory_text(state):
    if not state["inventory"]:
        return "You are carrying nothing."
    return "You are carrying: " + ", ".join(state["inventory"])


if __name__ == "__main__":
    game = new_game()
    print(look(game))
    print(take(game, "torch"))
    print(take(game, "torch"))
    print(inventory_text(game))
    move(game, "north")
    move(game, "east")
    print(look(game))
```

```python tests
def test_new_game_has_items_per_room():
    state = new_game()
    assert "items" in state, 'The state needs an "items" dict'
    assert state["items"]["library"] == ["key", "scroll"], f'The library starts with ["key", "scroll"], got {state["items"].get("library")!r}'
    assert state["items"]["crypt"] == [], "A room without items should have an empty list"
    for room_id in ROOMS:
        assert room_id in state["items"], f"state[\"items\"] needs an entry for {room_id!r}"


def test_items_are_copies():
    a = new_game()
    b = new_game()
    a["items"]["library"].remove("key")
    assert b["items"]["library"] == ["key", "scroll"], "Every new_game() needs its own copy of the item lists (use list(...))"
    assert ROOMS["library"]["items"] == ["key", "scroll"], "ROOMS itself must never change: copy the lists with list(...)"


def test_take_moves_the_item():
    state = new_game()
    text = take(state, "torch")
    assert text == "You take the torch.", f"Expected 'You take the torch.', got {text!r}"
    assert state["inventory"] == ["torch"], f"The torch should be in the inventory, got {state['inventory']!r}"
    assert "torch" not in state["items"]["hall"], "The torch must leave the room when you take it"


def test_take_something_that_is_not_here():
    state = new_game()
    text = take(state, "key")
    assert text == "There is no key here.", f"Expected 'There is no key here.', got {text!r}"
    assert state["inventory"] == [], "Nothing should be added to the inventory"


def test_cannot_take_twice():
    state = new_game()
    take(state, "torch")
    assert take(state, "torch") == "There is no torch here.", "The torch is already in your pack, so it is not in the room any more"
    assert state["inventory"] == ["torch"], "You must not end up with two torches"


def test_taking_in_another_room():
    state = new_game()
    move(state, "north")
    move(state, "east")
    take(state, "key")
    take(state, "scroll")
    assert state["inventory"] == ["key", "scroll"], f"Expected ['key', 'scroll'], got {state['inventory']!r}"
    assert state["items"]["library"] == [], "The library should be empty now"


def test_inventory_text():
    state = new_game()
    assert inventory_text(state) == "You are carrying nothing.", f"An empty pack should say 'You are carrying nothing.', got {inventory_text(state)!r}"
    take(state, "torch")
    assert inventory_text(state) == "You are carrying: torch", f"Got {inventory_text(state)!r}"
    move(state, "north")
    move(state, "east")
    take(state, "scroll")
    assert inventory_text(state) == "You are carrying: torch, scroll", f"Items should be listed in pickup order, got {inventory_text(state)!r}"


def test_look_lists_items():
    state = new_game()
    lines = look(state).splitlines()
    assert lines[-1] == "You see: torch", f"The hall holds a torch, so the last line should be 'You see: torch', got {lines[-1]!r}"
    take(state, "torch")
    assert look(state) == describe_room(ROOMS["hall"]), "When the room has no items, look() should add no 'You see' line"


def test_look_lists_several_items():
    state = new_game()
    move(state, "north")
    move(state, "east")
    assert look(state).splitlines()[-1] == "You see: key, scroll", "Several items are separated by comma and space"
```

## Hints
- Build the dict with a loop: `items[room_id] = list(room["items"])`. The `list(...)` call makes the copy.
- `here = state["items"][state["room"]]` is the list of items in the current room. Use `in`, `.remove()` and `.append()`.
- In `look`, `if here:` is true only when the list is not empty. Add `"\nYou see: " + ", ".join(here)` to the text.
