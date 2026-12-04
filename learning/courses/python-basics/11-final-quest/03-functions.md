---
title: Quest Log Functions
type: code
runtime: any
check: tests
xp: 20
---
Now we give the log some **behaviour**. Instead of poking at the list by hand, we write small functions that each do one job. Every function takes the list of quests as its first argument.

You already have all the ideas for this:

```python
def find_quest(quests, title):
    """Return the quest with this title, or None."""
    for quest in quests:
        if quest["title"] == title:
            return quest
    return None
```

A `return` inside a loop ends the whole function as soon as the quest is found. If the loop finishes without finding anything, the last line returns `None`.

Lists and dicts can be **changed inside a function**. When a function receives a list and appends to it, the caller's list changes too. That is how `add_quest` can work without a `return`.

## Task

The data from the last lesson is in the starter, followed by five empty functions with docstrings. Fill in each one:

1. `add_quest(quests, title, reward)` appends a new quest dict to the list. A new quest is **not done** yet.
2. `find_quest(quests, title)` returns the quest dict with that title, or `None`.
3. `complete_quest(quests, title)` sets that quest's `"done"` to `True`. If there is no such quest, it raises a `ValueError` with a helpful message. (Reuse `find_quest`!)
4. `completed(quests)` returns a **new list** with only the finished quests.
5. `total_reward(quests)` returns the sum of the rewards of the quests in the list.

The last line of the starter prints the gold earned from the finished quests. With the data above it should say `Gold earned so far: 80`.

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
    pass


def find_quest(quests, title):
    """Return the quest with this title, or None if there is no such quest."""
    pass


def complete_quest(quests, title):
    """Mark the quest as done. Raise a ValueError if it does not exist."""
    pass


def completed(quests):
    """Return a new list with only the finished quests."""
    pass


def total_reward(quests):
    """Return the sum of the rewards of all quests in the list."""
    pass


print(f"Gold earned so far: {total_reward(completed(quests))}")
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


print(f"Gold earned so far: {total_reward(completed(quests))}")
```

```python tests
def _sample():
    return [
        {"title": "A", "reward": 10, "done": True},
        {"title": "B", "reward": 5, "done": False},
        {"title": "C", "reward": 20, "done": True},
    ]


def test_add_quest():
    log = []
    add_quest(log, "Fetch water", 7)
    assert log == [{"title": "Fetch water", "reward": 7, "done": False}], f"add_quest should append a dict with title, reward and done=False. The list is now {log!r}"
    add_quest(log, "Chop wood", 9)
    assert len(log) == 2 and log[1]["title"] == "Chop wood", "add_quest should add to the end of the list each time it is called"


def test_find_quest():
    log = _sample()
    assert find_quest(log, "B") == {"title": "B", "reward": 5, "done": False}, 'find_quest(log, "B") should return the dict of quest B'
    assert find_quest(log, "Z") is None, 'find_quest(log, "Z") should return None when the quest does not exist'
    assert find_quest([], "A") is None, "find_quest on an empty list should return None"


def test_find_returns_the_real_quest():
    log = _sample()
    find_quest(log, "B")["reward"] = 99
    assert log[1]["reward"] == 99, "find_quest should return the quest itself (not a copy), so changes to it show up in the list"


def test_complete_quest():
    log = _sample()
    complete_quest(log, "B")
    assert log[1]["done"] is True, 'complete_quest(log, "B") should set the done value of B to True'
    assert log[0]["done"] is True and log[2]["done"] is True, "Other quests should not change"


def test_complete_unknown_quest_raises():
    log = _sample()
    try:
        complete_quest(log, "Nope")
    except ValueError as err:
        assert str(err).strip() != "", "Give the ValueError a helpful message, for example the title that was not found"
    else:
        raise AssertionError('complete_quest(log, "Nope") should raise a ValueError')


def test_completed():
    log = _sample()
    got = completed(log)
    assert [q["title"] for q in got] == ["A", "C"], f"completed(log) should return the quests A and C, got {[q['title'] for q in got]}"
    assert len(log) == 3, "completed() should build a new list and leave the original list alone"
    assert completed([]) == [], "completed([]) should return an empty list"


def test_total_reward():
    log = _sample()
    assert total_reward(log) == 35, "total_reward(log) should return 35 (10 + 5 + 20)"
    assert total_reward(completed(log)) == 30, "total_reward(completed(log)) should return 30"
    assert total_reward([]) == 0, "total_reward([]) should return 0"


def test_program_output():
    assert OUTPUT.strip() == "Gold earned so far: 80", f"The program should print 'Gold earned so far: 80', got {OUTPUT.strip()!r}"
```

## Hints
- `add_quest` is one line: `quests.append({...})` with the three keys, and `"done": False`.
- `find_quest`: loop over the quests, `return quest` when the title matches, and `return None` after the loop.
- `complete_quest`: `quest = find_quest(quests, title)`. If it is `None`, `raise ValueError(...)`. Otherwise set `quest["done"] = True`.
- `completed` and `total_reward` both loop over the list. Use `result.append(quest)` and `total += quest["reward"]`.
