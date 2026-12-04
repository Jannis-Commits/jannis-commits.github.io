---
title: The Report
type: code
runtime: any
check: tests
xp: 20
---
A log nobody can read is no use. Next we turn the data into a **report**: one string with a line for every quest and a summary at the bottom. Building the lines in a **list** and joining them is the tidy way:

```python
lines = ["first", "second"]
text = "\n".join(lines)
print(text)
```

`"\n".join(lines)` glues the items together with a line break between them. It is a string method, so the **separator** goes in front of the dot.

Splitting the work in two also pays off. `make_report` only **builds** the text and returns it. A second function, `save_report`, takes care of the file. A function that returns text can be tested, printed *and* saved, all without being rewritten.

## Task

The starter has the functions from the last lesson. Write the two new ones:

**`make_report(quests)`** returns a string with exactly these lines (here for two quests):

```text
=== QUEST LOG ===
[x] Slay the Slime (50 gold)
[ ] Brew a Potion (40 gold)
-----------------
Done: 1/2
Earned: 50 gold
```

- Finished quests start with `[x]`, unfinished ones with `[ ]` (a space between the brackets).
- `Done:` shows the number of finished quests over the total number of quests.
- `Earned:` is the total reward of the **finished** quests.
- The last line has **no** line break at the end of the string.

**`save_report(quests, filename)`** writes the report to a file (use `with`), followed by a final line break.

The program at the bottom finishes the "Brew a Potion" quest, prints the report and saves it to `report.txt`. It is already there, so it will work as soon as your functions do.

```python starter
quests = [
    {"title": "Slay the Slime", "reward": 50, "done": True},
    {"title": "Rescue the Cat", "reward": 30, "done": True},
    {"title": "Brew a Potion", "reward": 40, "done": False},
    {"title": "Map the Cave", "reward": 80, "done": False},
    {"title": "Defeat the Dragon", "reward": 500, "done": False},
]


def add_quest(quests, title, reward):
    """Add a new, unfinished quest to the list."""
    quests.append({"title": title, "reward": reward, "done": False})


def find_quest(quests, title):
    """Return the quest with this title, or None if there is no such quest."""
    for quest in quests:
        if quest["title"] == title:
            return quest
    return None


def complete_quest(quests, title):
    """Mark the quest as done. Raise a ValueError if it does not exist."""
    quest = find_quest(quests, title)
    if quest is None:
        raise ValueError(f"No quest named {title!r}")
    quest["done"] = True


def completed(quests):
    """Return a new list with only the finished quests."""
    result = []
    for quest in quests:
        if quest["done"]:
            result.append(quest)
    return result


def total_reward(quests):
    """Return the sum of the rewards of all quests in the list."""
    total = 0
    for quest in quests:
        total += quest["reward"]
    return total


def make_report(quests):
    """Return the quest log as one multi-line string."""
    pass


def save_report(quests, filename):
    """Write the report to a file."""
    pass


complete_quest(quests, "Brew a Potion")
print(make_report(quests))
save_report(quests, "report.txt")
```

```python solution
quests = [
    {"title": "Slay the Slime", "reward": 50, "done": True},
    {"title": "Rescue the Cat", "reward": 30, "done": True},
    {"title": "Brew a Potion", "reward": 40, "done": False},
    {"title": "Map the Cave", "reward": 80, "done": False},
    {"title": "Defeat the Dragon", "reward": 500, "done": False},
]


def add_quest(quests, title, reward):
    """Add a new, unfinished quest to the list."""
    quests.append({"title": title, "reward": reward, "done": False})


def find_quest(quests, title):
    """Return the quest with this title, or None if there is no such quest."""
    for quest in quests:
        if quest["title"] == title:
            return quest
    return None


def complete_quest(quests, title):
    """Mark the quest as done. Raise a ValueError if it does not exist."""
    quest = find_quest(quests, title)
    if quest is None:
        raise ValueError(f"No quest named {title!r}")
    quest["done"] = True


def completed(quests):
    """Return a new list with only the finished quests."""
    result = []
    for quest in quests:
        if quest["done"]:
            result.append(quest)
    return result


def total_reward(quests):
    """Return the sum of the rewards of all quests in the list."""
    total = 0
    for quest in quests:
        total += quest["reward"]
    return total


def make_report(quests):
    """Return the quest log as one multi-line string."""
    lines = ["=== QUEST LOG ==="]
    for quest in quests:
        if quest["done"]:
            mark = "x"
        else:
            mark = " "
        lines.append(f"[{mark}] {quest['title']} ({quest['reward']} gold)")
    finished = completed(quests)
    lines.append("-----------------")
    lines.append(f"Done: {len(finished)}/{len(quests)}")
    lines.append(f"Earned: {total_reward(finished)} gold")
    return "\n".join(lines)


def save_report(quests, filename):
    """Write the report to a file."""
    with open(filename, "w") as f:
        f.write(make_report(quests) + "\n")


complete_quest(quests, "Brew a Potion")
print(make_report(quests))
save_report(quests, "report.txt")
```

```python tests
def _sample():
    return [
        {"title": "Slay the Slime", "reward": 50, "done": True},
        {"title": "Brew a Potion", "reward": 40, "done": False},
    ]


SAMPLE_REPORT = """=== QUEST LOG ===
[x] Slay the Slime (50 gold)
[ ] Brew a Potion (40 gold)
-----------------
Done: 1/2
Earned: 50 gold"""


def test_make_report_returns_a_string():
    report = make_report(_sample())
    assert isinstance(report, str), "make_report should RETURN a string (not print it, and not return a list)"


def test_make_report_exact():
    report = make_report(_sample())
    assert report == SAMPLE_REPORT, "make_report gave the wrong text. Expected:\n" + SAMPLE_REPORT + "\n\nbut got:\n" + report


def test_make_report_empty_log():
    report = make_report([])
    assert report.splitlines() == ["=== QUEST LOG ===", "-----------------", "Done: 0/0", "Earned: 0 gold"], f"An empty log should still give a header, the divider and the summary. Got: {report!r}"


def test_make_report_all_done():
    log = [{"title": "A", "reward": 5, "done": True}, {"title": "B", "reward": 7, "done": True}]
    report = make_report(log)
    assert "Done: 2/2" in report and "Earned: 12 gold" in report, f"With two finished quests the summary should say Done: 2/2 and Earned: 12 gold. Got: {report!r}"


def test_save_report():
    import os
    save_report(_sample(), "check-report.txt")
    assert os.path.exists("check-report.txt"), "save_report should create the file with the given name"
    with open("check-report.txt") as check:
        content = check.read()
    assert content == SAMPLE_REPORT + "\n", f"The file should hold the report followed by one line break. It holds: {content!r}"


def test_program_prints_report():
    lines = OUTPUT.strip().splitlines()
    assert lines[:1] == ["=== QUEST LOG ==="], "The program prints the report, so the first line of output should be === QUEST LOG ==="
    assert "[x] Brew a Potion (40 gold)" in lines, "Brew a Potion should show as finished in the printed report"
    assert lines[-2:] == ["Done: 3/5", "Earned: 120 gold"], f"The summary should say Done: 3/5 and Earned: 120 gold. Got: {lines[-2:]}"


def test_program_saved_report():
    with open("report.txt") as check:
        content = check.read()
    assert content.startswith("=== QUEST LOG ==="), "The program should save the report to report.txt"
```

## Hints
- Start with `lines = ["=== QUEST LOG ==="]`, then `lines.append(...)` for each quest, the divider and the two summary lines.
- Use an `if quest["done"]:` to pick the mark: `"x"` or `" "`. Then `f"[{mark}] {quest['title']} ({quest['reward']} gold)"`.
- Reuse your own functions: `finished = completed(quests)` and `total_reward(finished)`.
- Return `"\n".join(lines)`. For `save_report`, write `make_report(quests) + "\n"` inside a `with open(filename, "w") as f:` block.
