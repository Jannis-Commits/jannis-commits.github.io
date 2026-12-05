---
title: "The Command Parser"
type: code
runtime: any
check: tests
xp: 20
---

A player does not call `move(state, "north")`. They type `go north`. We need a **parser**: a function that turns a line of text into something the game understands.

Our commands all have the same shape: a **verb** and maybe a **noun**.

```python
"go north"   ->  verb "go",   noun "north"
"take key"   ->  verb "take", noun "key"
"look"       ->  verb "look", noun ""
```

`str.split()` with no arguments splits on any amount of whitespace and drops the empty pieces, so `"  go   north ".split()` is `["go", "north"]`. Combine it with `.lower()` and the player can type however they like.

A function can return **two values** as a tuple: `return (verb, noun)`. The caller unpacks it: `verb, noun = parse(command)`.

Then `run_command(state, command)` is the **dispatcher**: it looks at the verb and calls the right function. A long `if` / `elif` chain is perfectly fine here. The last branch catches everything we do not know, so the game never crashes on typos.

## Task

Write two functions:

1. `parse(command)` returns `(verb, noun)` as lower-case strings. The noun is everything after the verb (joined by single spaces), with the word `the` left out. No words at all gives `("", "")`.
2. `run_command(state, command)` parses the command and **returns the text** to show:
   - `look` calls `look(state)`
   - `go <direction>` calls `move`. A bare `go` returns `Go where?`
   - `take <item>` calls `take`. A bare `take` returns `Take what?`
   - `inventory` (or just `i`) calls `inventory_text`
   - an empty command returns `Type a command, adventurer.`
   - anything else returns `I don't understand '<command>'.` (the command as typed, without surrounding spaces)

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


def parse(command):
    # TODO 1: split the command into (verb, noun), both lower case. "Take  the KEY" -> ("take", "key")
    #         no words at all -> ("", "")
    pass


def run_command(state, command):
    # TODO 2: parse the command, then call look / move / take / inventory_text and return their text
    #         (see the Task for the exact messages of the special cases)
    pass


if __name__ == "__main__":
    game = new_game()
    for line in ["look", "take torch", "go north", "GO  East", "take the key", "inventory", "dance"]:
        print(">", line)
        print(run_command(game, line))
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


def parse(command):
    words = command.lower().split()
    words = [word for word in words if word != "the"]
    if not words:
        return ("", "")
    return (words[0], " ".join(words[1:]))


def run_command(state, command):
    verb, noun = parse(command)
    if verb == "":
        return "Type a command, adventurer."
    if verb == "look":
        return look(state)
    if verb == "go":
        if noun == "":
            return "Go where?"
        return move(state, noun)
    if verb == "take":
        if noun == "":
            return "Take what?"
        return take(state, noun)
    if verb in ("inventory", "i"):
        return inventory_text(state)
    return f"I don't understand '{command.strip()}'."


if __name__ == "__main__":
    game = new_game()
    for line in ["look", "take torch", "go north", "GO  East", "take the key", "inventory", "dance"]:
        print(">", line)
        print(run_command(game, line))
```

```python tests
def test_parse_simple():
    assert parse("look") == ("look", ""), f'parse("look") should be ("look", ""), got {parse("look")!r}'
    assert parse("go north") == ("go", "north"), f'parse("go north") should be ("go", "north"), got {parse("go north")!r}'
    assert parse("take key") == ("take", "key"), f'parse("take key") should be ("take", "key"), got {parse("take key")!r}'


def test_parse_ignores_case_and_spaces():
    assert parse("  GO   North  ") == ("go", "north"), f"Case and extra spaces should not matter, got {parse('  GO   North  ')!r}"
    assert parse("Take KEY") == ("take", "key"), "Lower-case everything"


def test_parse_skips_the():
    assert parse("take the key") == ("take", "key"), f'parse("take the key") should be ("take", "key"), got {parse("take the key")!r}'


def test_parse_empty():
    assert parse("") == ("", ""), 'An empty command should give ("", "")'
    assert parse("    ") == ("", ""), 'A command with only spaces should give ("", "")'


def test_parse_returns_a_tuple_of_two_strings():
    result = parse("take rusty sword")
    assert len(result) == 2, "parse should return exactly two things: the verb and the noun"
    assert result == ("take", "rusty sword"), f'Everything after the verb is the noun: expected ("take", "rusty sword"), got {result!r}'


def test_look_and_go():
    state = new_game()
    assert run_command(state, "look") == look(state), '"look" should give the same text as look(state)'
    text = run_command(state, "go north")
    assert state["room"] == "crypt", '"go north" should walk to the crypt'
    assert text == describe_room(ROOMS["crypt"]), "The command should return the text of the new room"


def test_take_and_inventory():
    state = new_game()
    assert run_command(state, "take torch") == "You take the torch.", '"take torch" should pick the torch up'
    assert run_command(state, "inventory") == "You are carrying: torch", '"inventory" should list the torch'
    assert run_command(state, "i") == "You are carrying: torch", '"i" is a short form of "inventory"'


def test_commands_are_forgiving():
    state = new_game()
    run_command(state, "  GO   NORTH ")
    assert state["room"] == "crypt", "Upper case and extra spaces should not stop a command from working"
    run_command(state, "go east")
    assert run_command(state, "Take The Key") == "You take the key.", '"Take The Key" should work like "take key"'


def test_missing_nouns():
    state = new_game()
    assert run_command(state, "go") == "Go where?", 'A bare "go" should answer "Go where?"'
    assert run_command(state, "take") == "Take what?", 'A bare "take" should answer "Take what?"'
    assert state["room"] == "hall" and state["inventory"] == [], "These questions must not change the game"


def test_unknown_commands():
    state = new_game()
    text = run_command(state, "dance wildly")
    assert text == "I don't understand 'dance wildly'.", f"Expected \"I don't understand 'dance wildly'.\", got {text!r}"


def test_empty_command():
    assert run_command(new_game(), "   ") == "Type a command, adventurer.", 'An empty command should answer "Type a command, adventurer."'
```

## Hints
- `words = command.lower().split()` does the heavy lifting. If `words` is empty, return `("", "")`.
- The verb is `words[0]`. The noun is `" ".join(words[1:])`. To drop `the`, filter the list first with a list comprehension.
- In `run_command`, start with `verb, noun = parse(command)`, then one `if` per verb. Use `verb in ("inventory", "i")` for the shortcut.
