---
title: "Boss: The Gatekeeper"
type: code
runtime: any
check: tests
xp: 40
boss: true
---
The castle gate has a new guard, and it is you. Every visitor must state their name, their level and whether they carry a guild pass. Your job is to decide who gets in. This boss combines the whole chapter: `input()`, `int()`, `if` / `elif` / `else`, and `and`.

The gate rules, checked from top to bottom:

- Level **10 or higher** **and** a pass (`yes`): the gate opens.
- Level 10 or higher but **no pass**: the visitor must show the pass.
- Level **5 to 9**: come back at level 10.
- Anything lower: run along, little one.

The visitor's answers are supplied for you, just like in the last lesson.

## Task

Write a program that:

1. Asks `Name: ` and stores the answer in `name`.
2. Asks `Level: ` and stores it as an **int** in `level`.
3. Asks `Guild pass (yes/no): ` and stores the answer in `pass_answer`.
4. Prints **exactly one** verdict line, depending on the rules above:
   - `Gate opens. Welcome, <name>!`
   - `Show your guild pass first, <name>.`
   - `Come back at level 10, <name>.`
   - `Run along, little one.`

Today's visitor is Rowan, level 12, without a pass. So the screen should end with `Show your guild pass first, Rowan.`

```text stdin
Rowan
12
no
```

```python starter
# Boss: The Gatekeeper
name = input("Name: ")
# ask for the level (as a number) and for the guild pass

# decide: gate opens / show pass / come back later / run along
```

```python solution
# Boss: The Gatekeeper
name = input("Name: ")
level = int(input("Level: "))
pass_answer = input("Guild pass (yes/no): ")

if level >= 10 and pass_answer == "yes":
    print(f"Gate opens. Welcome, {name}!")
elif level >= 10:
    print(f"Show your guild pass first, {name}.")
elif level >= 5:
    print(f"Come back at level 10, {name}.")
else:
    print("Run along, little one.")
```

```python tests
def _lines():
    return OUTPUT.strip().splitlines()


def test_asks_all_three_questions():
    text = OUTPUT
    assert "Name: Rowan" in text, 'Ask the name with input("Name: ")'
    assert "Level: 12" in text, 'Ask the level with input("Level: ")'
    assert "Guild pass (yes/no): no" in text, 'Ask for the pass with input("Guild pass (yes/no): ")'


def test_level_is_a_number():
    assert "level" in globals(), "Store the level in a variable called level"
    assert isinstance(level, int), "level must be a number: wrap input() in int()"
    assert level == 12, "level should be 12 for today's visitor"


def test_stores_answers():
    assert name == "Rowan", "Store the first answer in a variable called name"
    assert pass_answer == "no", "Store the third answer in a variable called pass_answer"


def test_exactly_one_verdict():
    lines = _lines()
    assert len(lines) == 4, f"Expect 3 question lines plus exactly 1 verdict line, found {len(lines)} lines"


def test_verdict_text():
    lines = _lines()
    assert lines[-1] == "Show your guild pass first, Rowan.", "A level 12 visitor without a pass should hear: Show your guild pass first, Rowan."
```

## Hints
- The first rule needs two conditions at once: `if level >= 10 and pass_answer == "yes":`.
- Order matters: test the pass rule first, then `elif level >= 10:` (which now means "no pass"), then `elif level >= 5:`, then `else:`.
- Use f-strings for the messages that include the name, for example `print(f"Come back at level 10, {name}.")`.
