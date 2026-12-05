---
title: "The Game Loop"
type: code
runtime: any
check: tests
xp: 25
---

So far the game answers when **we** call its functions. A real adventure asks the player what to do, over and over, until the game is over. That is a **game loop**.

```python
while True:
    command = input("> ")
    if command == "quit":
        break
    print(run_command(state, command))
```

`input("> ")` prints the prompt, waits for a line and returns it as a string. `while True` loops forever, and `break` is the way out.

Two things make the loop sturdy:

- **`parse` for quitting:** `parse(command)[0] == "quit"` also accepts `QUIT` with stray spaces.
- **`EOFError`:** when a program runs out of input (the stdin box is empty, or the player presses Ctrl-D), `input()` raises `EOFError`. Catch it with `try` / `except` so the game ends politely instead of crashing with a traceback.

On this platform the lines in the **stdin box** play the part of the keyboard: each `input()` call takes the next line and shows it, like a terminal. The box is pre-filled with a small play-through, so just press Run.

Finally, wrap the start in `if __name__ == "__main__":`. That way the tests can import your functions without starting a game.

## Task

Write `main()` and call it when the file is run directly. It must:

1. Create a game, print `=== The Lost Crypt ===`, then print `look(state)`.
2. Loop: read a command with `input("> ")`, and print the text returned by `run_command`.
3. Stop the loop when the command is `quit`, or when the input runs out (`EOFError`).
4. Print `Farewell, adventurer.` after the loop.
5. Be started by `if __name__ == "__main__":`.

The stdin box is filled with a short play-through. Run it and watch yourself explore the crypt.

```text stdin
look
go north
go east
take key
inventory
go west
go south
dance
quit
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


def main():
    # TODO 1: make a new game, print the title "=== The Lost Crypt ===" and the first look()
    # TODO 2: loop: read a command with input("> "), and print run_command(state, command)
    # TODO 3: the command "quit" ends the loop
    # TODO 4: if the input runs out (EOFError), end the loop too
    # TODO 5: after the loop print "Farewell, adventurer."
    pass


# TODO 6: call main() only when this file is run directly (if __name__ == "__main__":)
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


def test_main_exists():
    assert callable(main), "Define a function called main()"


def test_title_and_first_room():
    out = play(["quit"])
    assert "=== The Lost Crypt ===" in out, "main() should print the title === The Lost Crypt ==="
    assert "The Entrance Hall" in out, "main() should show the first room (look) before asking for a command"


def test_prompt():
    out = play(["look", "quit"])
    assert "> look" in out, 'Ask with input("> "): the prompt is a greater-than sign and a space'


def test_commands_are_executed():
    out = play(["go north", "quit"])
    assert "Stone coffins line the walls" in out, 'After "go north" the crypt should be shown'


def test_every_command_is_answered():
    out = play(["take torch", "take torch", "dance", "quit"])
    assert "You take the torch." in out, "take torch should work inside the loop"
    assert "There is no torch here." in out, "A second take should report that the torch is gone"
    assert "I don't understand 'dance'." in out, "Unknown commands should be answered too"


def test_quit_ends_the_game():
    out = play(["quit", "look"])
    assert out.count("The Entrance Hall") == 1, "After \"quit\" the loop must stop, so the later \"look\" is never read"
    assert out.rstrip().endswith("Farewell, adventurer."), "The last line should be: Farewell, adventurer."


def test_quit_in_capitals():
    out = play(["  QUIT  ", "look"])
    assert out.count("The Entrance Hall") == 1, 'Use parse() so that "  QUIT  " also ends the game'


def test_running_out_of_input_is_fine():
    out = play(["go north"])
    assert "Farewell, adventurer." in out, "When the input runs out (EOFError) the game should end with the farewell, not crash"


def test_the_sample_run():
    assert "=== The Lost Crypt ===" in OUTPUT, "Run the program: main() must be called under if __name__ == \"__main__\":"
    assert "You take the key." in OUTPUT, "The prepared commands take the key in the library"
    assert "You are carrying: key" in OUTPUT, "The inventory command should show the key"
    assert "I don't understand 'dance'." in OUTPUT, "The prepared commands include one nonsense word"
    assert OUTPUT.rstrip().endswith("Farewell, adventurer."), "The prepared commands end with quit"
```

## Hints
- `while True:` with a `try: command = input("> ")` inside, and `except EOFError: break`.
- Use `parse(command)[0] == "quit"` to test for the quit command, then `break` out of the loop.
- Put `print("Farewell, adventurer.")` after the loop (not inside it), and finish the file with `if __name__ == "__main__":` and `main()` indented under it.
