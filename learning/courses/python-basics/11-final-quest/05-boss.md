---
title: "Final Boss: Quest Log"
type: code
runtime: any
check: tests
xp: 100
boss: true
---
This is it: the final boss. Your Quest Log can already add, find and finish quests, and it can print a report. What it cannot do yet is **remember** anything. Close the program and every quest is forgotten. Time to give it a memory, and to wrap everything up in a finished program.

You will use almost everything you have learned: lists, dicts, loops, functions, string methods, files, `with`, `try` / `except` and `raise`.

## Task

The starter contains all the functions you wrote so far, plus the starter data as `starter_quests`. Add these three functions:

**`save_quests(quests, filename)`** writes one line per quest, in the form `title|reward|status`, where status is `done` or `todo`:

```text
Slay the Slime|50|done
Brew a Potion|40|todo
```

**`load_quests(filename)`** reads such a file back into a list of quest dicts (with the reward as an **int** and `done` as `True`/`False`).

- If the file does not exist, return an **empty list**.
- Ignore blank lines.
- A **broken line** (it does not split into exactly three parts, or the reward is not a number) must be **skipped**, not crash the program.

**`best_pending(quests)`** returns the **unfinished** quest with the highest reward, or `None` if everything is finished (or the list is empty).

Then write the **main program** at the bottom of the file, in this order:

1. Load the quests from `"questlog.txt"` into `quests`.
2. If the list is empty, start with a copy of the starter data: `quests = list(starter_quests)`.
3. Finish the quest `"Brew a Potion"`.
4. Print `Next quest: ` followed by the title of `best_pending(quests)`. If there is nothing pending, print `All quests done!` instead.
5. Print the report.
6. Save the quests to `"questlog.txt"` and the report to `"report.txt"`.

Run it twice if you like: the second time it picks up where the first one stopped.

```python starter
starter_quests = [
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


def save_quests(quests, filename):
    """Save the quests to a file, one line per quest: title|reward|status."""
    pass


def load_quests(filename):
    """Load the quests from a file. Missing file: empty list. Broken lines are skipped."""
    pass


def best_pending(quests):
    """Return the unfinished quest with the highest reward, or None."""
    pass


# --- Main program ---
quests = []
# 1. load from questlog.txt
# 2. fall back to a copy of starter_quests when the list is empty
# 3. finish "Brew a Potion"
# 4. print the next quest
# 5. print the report
# 6. save the quests and the report
```

```python solution
starter_quests = [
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


def save_quests(quests, filename):
    """Save the quests to a file, one line per quest: title|reward|status."""
    with open(filename, "w") as f:
        for quest in quests:
            if quest["done"]:
                status = "done"
            else:
                status = "todo"
            f.write(f"{quest['title']}|{quest['reward']}|{status}\n")


def load_quests(filename):
    """Load the quests from a file. Missing file: empty list. Broken lines are skipped."""
    quests = []
    try:
        with open(filename) as f:
            for line in f:
                line = line.strip()
                if line == "":
                    continue
                try:
                    title, reward, status = line.split("|")
                    quests.append({"title": title, "reward": int(reward), "done": status == "done"})
                except ValueError:
                    pass  # a broken line: skip it
    except FileNotFoundError:
        return []
    return quests


def best_pending(quests):
    """Return the unfinished quest with the highest reward, or None."""
    best = None
    for quest in quests:
        if quest["done"]:
            continue
        if best is None or quest["reward"] > best["reward"]:
            best = quest
    return best


# --- Main program ---
quests = load_quests("questlog.txt")
if len(quests) == 0:
    quests = list(starter_quests)

complete_quest(quests, "Brew a Potion")

best = best_pending(quests)
if best is None:
    print("All quests done!")
else:
    print(f"Next quest: {best['title']}")

print(make_report(quests))

save_quests(quests, "questlog.txt")
save_report(quests, "report.txt")
```

```python tests
import os


def _sample():
    return [
        {"title": "Slay the Slime", "reward": 50, "done": True},
        {"title": "Brew a Potion", "reward": 40, "done": False},
        {"title": "Map the Cave", "reward": 80, "done": False},
    ]


def _read(filename):
    with open(filename) as check:
        return check.read()


def test_old_functions_still_work():
    log = []
    add_quest(log, "A", 5)
    assert find_quest(log, "A") == {"title": "A", "reward": 5, "done": False}, "add_quest and find_quest from the earlier lessons should still work"
    complete_quest(log, "A")
    assert total_reward(completed(log)) == 5, "complete_quest, completed and total_reward should still work"
    assert "=== QUEST LOG ===" in make_report(log), "make_report should still work"


def test_save_quests_format():
    save_quests(_sample(), "t1.txt")
    got = _read("t1.txt")
    want = "Slay the Slime|50|done\nBrew a Potion|40|todo\nMap the Cave|80|todo\n"
    assert got == want, f"The save file should look like title|reward|status, one quest per line. Expected {want!r}, got {got!r}"


def test_round_trip():
    save_quests(_sample(), "t2.txt")
    assert load_quests("t2.txt") == _sample(), "Saving and then loading the quests should give back the same list"


def test_load_converts_types():
    with open("t3.txt", "w") as f:
        f.write("Fetch water|7|done\n")
    got = load_quests("t3.txt")
    assert got == [{"title": "Fetch water", "reward": 7, "done": True}], f"load_quests should give reward as an int and done as True/False, got {got!r}"
    assert isinstance(got[0]["reward"], int), "reward must be an int"


def test_load_missing_file():
    assert load_quests("this-file-does-not-exist.txt") == [], "load_quests of a missing file should return an empty list"


def test_load_skips_blank_and_broken_lines():
    with open("t4.txt", "w") as f:
        f.write("Good one|10|done\n\nbroken line without bars\nBad reward|lots|todo\nToo|many|parts|here\nLast one|5|todo\n")
    got = load_quests("t4.txt")
    assert [q["title"] for q in got] == ["Good one", "Last one"], f"Blank and broken lines should be skipped. Loaded titles: {[q['title'] for q in got]}"
    assert got[0]["done"] is True and got[1]["done"] is False, "The status of each loaded quest should be read correctly"


def test_best_pending():
    best = best_pending(_sample())
    assert best is not None and best["title"] == "Map the Cave", "best_pending should return the unfinished quest with the highest reward (Map the Cave, 80 gold)"


def test_best_pending_ignores_finished_quests():
    log = [
        {"title": "Huge but done", "reward": 999, "done": True},
        {"title": "Small", "reward": 3, "done": False},
    ]
    best = best_pending(log)
    assert best is not None and best["title"] == "Small", "A finished quest can never be the best pending quest"


def test_best_pending_nothing_left():
    assert best_pending([]) is None, "best_pending([]) should return None"
    assert best_pending([{"title": "A", "reward": 1, "done": True}]) is None, "best_pending should return None when every quest is done"


def test_main_program_state():
    assert isinstance(quests, list) and len(quests) == 5, "After the main program, quests should hold the 5 quests"
    brew = find_quest(quests, "Brew a Potion")
    assert brew is not None and brew["done"] is True, 'The main program should finish "Brew a Potion"'


def test_main_program_output():
    lines = OUTPUT.strip().splitlines()
    assert lines[:1] == ["Next quest: Defeat the Dragon"], f"The first printed line should be 'Next quest: Defeat the Dragon', got {lines[:1]}"
    assert "=== QUEST LOG ===" in lines, "The program should print the report after the Next quest line"
    assert lines[-2:] == ["Done: 3/5", "Earned: 120 gold"], f"The report should end with Done: 3/5 and Earned: 120 gold. Got {lines[-2:]}"


def test_main_program_saved_files():
    assert os.path.exists("questlog.txt"), "The main program should save the quests to questlog.txt"
    saved = load_quests("questlog.txt")
    titles_done = {q["title"]: q["done"] for q in saved}
    assert titles_done.get("Brew a Potion") is True, "questlog.txt should record that Brew a Potion is done"
    assert len(saved) == 5, f"questlog.txt should hold all 5 quests, it holds {len(saved)}"
    assert os.path.exists("report.txt"), "The main program should save the report to report.txt"
    assert _read("report.txt").startswith("=== QUEST LOG ==="), "report.txt should hold the report"
```

## Hints
- `save_quests`: open the file with `with open(filename, "w") as f:`, loop over the quests and write an f-string like `f"{quest['title']}|{quest['reward']}|{status}\n"`. Pick `status` with an `if quest["done"]:`.
- `load_quests`: wrap the `with open(filename) as f:` part in `try:` / `except FileNotFoundError: return []`. Inside the loop `strip()` each line and `continue` when it is empty.
- For broken lines, put `title, reward, status = line.split("|")` and `int(reward)` in a second `try:` with `except ValueError:`. Both a wrong number of parts and a bad number raise a `ValueError`.
- `best_pending`: keep a variable `best = None`. For each unfinished quest, replace `best` if it is `None` or if this reward is higher.
- Main program: `quests = load_quests("questlog.txt")`, then `if len(quests) == 0:`, then call the functions in the order of the list above.
