---
title: "Finish the Project"
type: code
runtime: any
check: tests
xp: 80
boss: true
---

The map is drawn, the parser listens and the loop turns. One thing is missing: a **reason to play**. This is the boss fight, where we turn the toy into a game.

You will add four features, each a small change to code you already wrote:

- **A locked door.** The vault only opens when `"key"` is in the inventory. A locked door is just an `if` inside `move()`, placed *before* the state changes.
- **A win condition.** `is_won(state)` answers yes/no, which makes it a **predicate**: a function that returns a `bool`. The loop asks it after every command.
- **A move counter.** Each successful move adds `1` to `state["moves"]`, so the player can brag about their score.
- **A `help` command.** The text lives in a constant `HELP_TEXT`, because a value used in only one place but worth naming deserves a name.

When the game is won the loop must end. `break` leaves the loop, `return` leaves the whole function. Both work here. The prepared play-through in the stdin box shows a winning route, including one extra command at the very end that must **never** be read.

Run it, play it, then submit. The tests play full games with scripted input to make sure everything works together.

## Task

Finish The Lost Crypt:

1. `new_game()` adds `"moves": 0` to the state.
2. `move()` refuses to enter the vault without `"key"` in the inventory. It returns `The iron door is locked. Perhaps a key is hidden somewhere.` and changes nothing.
3. Every **successful** move adds 1 to `state["moves"]`.
4. `is_won(state)` returns `True` when the player is in the vault.
5. A constant `HELP_TEXT` holds `Commands: look, go <direction>, take <item>, inventory, help, quit`, and the command `help` returns it.
6. In `main()`, when the game is won, print `You win! The treasure is yours after N moves.` (with the real number) and end the game.

```text stdin
help
take torch
go north
go north
go east
take key
go west
go north
look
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
    # TODO 1: also count the player's moves: add "moves": 0 to the state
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
    # TODO 2: the vault is locked. If the target room is "vault" and "key" is not in the inventory,
    #         return "The iron door is locked. Perhaps a key is hidden somewhere." and stay where you are
    state["room"] = exits[direction]
    # TODO 3: count the move: state["moves"] goes up by one for every successful move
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


def is_won(state):
    # TODO 4: the game is won when the player stands in the vault
    return False


def parse(command):
    words = command.lower().split()
    words = [word for word in words if word != "the"]
    if not words:
        return ("", "")
    return (words[0], " ".join(words[1:]))


# TODO 5: a HELP_TEXT constant: "Commands: look, go <direction>, take <item>, inventory, help, quit"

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
    # TODO 6: the command "help" returns HELP_TEXT
    return f"I don't understand '{command.strip()}'."


def main():
    state = new_game()
    print("=== The Lost Crypt ===")
    print(look(state))
    while True:
        try:
            command = input("> ")
        except EOFError:
            break
        if parse(command)[0] == "quit":
            break
        print(run_command(state, command))
        # TODO 7: when is_won(state), print "You win! The treasure is yours after N moves." and end the game
    print("Farewell, adventurer.")


if __name__ == "__main__":
    main()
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
    return {"room": "hall", "inventory": [], "items": items, "moves": 0}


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
    target = exits[direction]
    if target == "vault" and "key" not in state["inventory"]:
        return "The iron door is locked. Perhaps a key is hidden somewhere."
    state["room"] = target
    state["moves"] += 1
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


def is_won(state):
    return state["room"] == "vault"


def parse(command):
    words = command.lower().split()
    words = [word for word in words if word != "the"]
    if not words:
        return ("", "")
    return (words[0], " ".join(words[1:]))


HELP_TEXT = "Commands: look, go <direction>, take <item>, inventory, help, quit"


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
    if verb == "help":
        return HELP_TEXT
    return f"I don't understand '{command.strip()}'."


def main():
    state = new_game()
    print("=== The Lost Crypt ===")
    print(look(state))
    while True:
        try:
            command = input("> ")
        except EOFError:
            break
        if parse(command)[0] == "quit":
            break
        print(run_command(state, command))
        if is_won(state):
            print(f"You win! The treasure is yours after {state['moves']} moves.")
            return
    print("Farewell, adventurer.")


if __name__ == "__main__":
    main()
```

```python tests
import builtins
import contextlib
import io


def play(commands):
    """Run main() with scripted input and return everything it printed."""
    pending = list(commands)

    def fake_input(prompt=""):
        if not pending:
            raise EOFError
        line = pending.pop(0)
        print(prompt + line)          # like a terminal, the typed line is echoed
        return line

    real_input = builtins.input
    builtins.input = fake_input
    buffer = io.StringIO()
    try:
        with contextlib.redirect_stdout(buffer):
            main()
    except EOFError:
        raise AssertionError("main() crashed with EOFError when the input ran out. Catch it with try / except EOFError and end the loop")
    finally:
        builtins.input = real_input
    return buffer.getvalue()


WIN_SCRIPT = ["take torch", "go north", "go east", "take key", "go west", "go north", "look"]


def test_moves_are_counted():
    state = new_game()
    assert state.get("moves") == 0, 'A new game starts with "moves": 0'
    move(state, "north")
    assert state["moves"] == 1, "A successful move should add 1 to state['moves']"
    move(state, "up")
    assert state["moves"] == 1, "A move into a wall is not counted"


def test_vault_is_locked_without_the_key():
    state = new_game()
    state["room"] = "crypt"
    text = move(state, "north")
    assert "locked" in text.lower(), f"Without the key the player should be told that the door is locked, got {text!r}"
    assert state["room"] == "crypt", "The player must stay in the crypt while the vault is locked"
    assert state["moves"] == 0, "A locked door is not a move"


def test_vault_opens_with_the_key():
    state = new_game()
    state["room"] = "crypt"
    state["inventory"].append("key")
    text = move(state, "north")
    assert state["room"] == "vault", "With the key in the inventory the player can enter the vault"
    assert "The Vault" in text, "move() should return the description of the vault"


def test_other_doors_are_not_locked():
    state = new_game()
    state["room"] = "crypt"
    move(state, "east")
    assert state["room"] == "library", "Only the vault is locked"


def test_is_won():
    state = new_game()
    assert is_won(state) is False, "At the start the game is not won"
    state["room"] = "vault"
    assert is_won(state) is True, "Standing in the vault wins the game"


def test_help_command():
    text = run_command(new_game(), "help")
    for word in ["look", "go", "take", "inventory", "quit"]:
        assert word in text, f"The help text should mention {word!r}, got {text!r}"


def test_full_game_is_won():
    out = play(WIN_SCRIPT)
    assert "You win!" in out, "Walking into the vault with the key should print 'You win! ...'"
    assert "after 4 moves" in out, "This route takes 4 moves; the win message should say 'after 4 moves'"
    assert out.count("The Vault") == 1, "The game must end right after the win: the final 'look' should never be read"


def test_the_lock_in_a_real_game():
    out = play(["go north", "go north", "quit"])
    assert "locked" in out.lower(), "Trying the iron door without the key should say it is locked"
    assert "You win" not in out, "You cannot win without the key"
    assert out.rstrip().endswith("Farewell, adventurer."), "Quitting still ends with the farewell"


def test_quit_still_works():
    out = play(["look", "quit", "look"])
    assert out.count("The Entrance Hall") == 2, "Only the first two commands run: the start screen and one look"


def test_the_prepared_play_through():
    assert "You win!" in OUTPUT, "Run the program: the prepared commands should end with a win"
    assert "locked" in OUTPUT.lower(), "The prepared commands also try the locked door"
    assert "Commands:" in OUTPUT, "The prepared commands start with help"
```

## Hints
- The lock goes right after you look up the target: `target = exits[direction]`, then `if target == "vault" and "key" not in state["inventory"]:`.
- Count the move with `state["moves"] += 1` just before `return look(state)`.
- In `main()`, check `is_won(state)` right after printing the command's answer. An f-string with `{state['moves']}` builds the win message, then `return` ends `main()`.
