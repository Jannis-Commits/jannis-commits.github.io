---
title: Comments
type: code
runtime: any
check: tests
xp: 15
---
Sometimes you want to write a note to yourself, or to the next adventurer who reads your code. That is what **comments** are for. Everything after a `#` on a line is ignored by Python:

```python
# This whole line is a comment
print("Visible")  # a comment can also follow code
```

Comments explain **why** the code does something. Good programmers write them for their future selves, because a spell you wrote three weeks ago is surprisingly hard to read.

Comments have a second, sneaky use: **switching code off**. Put a `#` in front of a line and Python skips it, but the line stays in your file so you can bring it back later:

```python
print("Hello")
# print("This line is switched off")
```

Programmers call this *commenting out* a line. Removing the `#` switches it back on again.

## Task

The guild's morning routine is half switched off. Edit the program so that it prints these lines, in this order:

```text
Wake up
Light the torches
Open the gates
```

The last line, which releases the dragon, must stay **commented out**. A dragon on the loose before breakfast is never a good idea. Then add a comment of your own above the code to say what the program does.

```python starter
print("Wake up")
# print("Light the torches")
# print("Open the gates")
# print("Release the dragon")
```

```python solution
# Morning routine of the guild
print("Wake up")
print("Light the torches")
print("Open the gates")
# print("Release the dragon")
```

```python tests
def test_torches_are_lit():
    assert "Light the torches" in OUTPUT, 'Switch on print("Light the torches") by removing its #'


def test_gates_are_open():
    assert "Open the gates" in OUTPUT, 'Switch on print("Open the gates") by removing its #'


def test_dragon_stays_locked_up():
    assert "Release the dragon" not in OUTPUT, "The dragon must stay locked up: keep that line commented out with #"


def test_order_is_right():
    lines = OUTPUT.strip().splitlines()
    assert lines == ["Wake up", "Light the torches", "Open the gates"], f"Expected 3 lines in the right order, got {lines}"
```

## Hints
- A line is switched on when it no longer starts with `#`. Delete the `#` and the space after it.
- Only two lines need to change: the torches and the gates.
- Your own comment is just a line that starts with `#`. Python ignores it.
