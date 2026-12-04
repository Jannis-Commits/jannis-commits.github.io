---
title: The Quest Log Data
type: code
runtime: any
check: tests
xp: 15
---
Every program starts with its **data**. Our Quest Log is a **list of dicts**. The list keeps the quests in order, and each dict describes one quest:

```python
quest = {"title": "Slay the Slime", "reward": 50, "done": True}
```

Putting dicts inside a list is one of the most common shapes in real Python programs. You can loop over the list and read each dict with square brackets:

```python
for quest in quests:
    print(quest["title"])
```

Notice the three kinds of values: `title` is text, `reward` is a number, and `done` is `True` or `False` (a Boolean, with no quotes).

## Task

The starter holds the first quest. Add the other four, in this order, so that `quests` contains these five quests:

| title | reward | done |
|---|---|---|
| Slay the Slime | 50 | True |
| Rescue the Cat | 30 | True |
| Brew a Potion | 40 | False |
| Map the Cave | 80 | False |
| Defeat the Dragon | 500 | False |

The last line of the program already prints how many quests the log holds. It should say `Quests loaded: 5`.

```python starter
quests = [
    {"title": "Slay the Slime", "reward": 50, "done": True},
    # add the other four quests here
]

print(f"Quests loaded: {len(quests)}")
```

```python solution
quests = [
    {"title": "Slay the Slime", "reward": 50, "done": True},
    {"title": "Rescue the Cat", "reward": 30, "done": True},
    {"title": "Brew a Potion", "reward": 40, "done": False},
    {"title": "Map the Cave", "reward": 80, "done": False},
    {"title": "Defeat the Dragon", "reward": 500, "done": False},
]

print(f"Quests loaded: {len(quests)}")
```

```python tests
EXPECTED = [
    {"title": "Slay the Slime", "reward": 50, "done": True},
    {"title": "Rescue the Cat", "reward": 30, "done": True},
    {"title": "Brew a Potion", "reward": 40, "done": False},
    {"title": "Map the Cave", "reward": 80, "done": False},
    {"title": "Defeat the Dragon", "reward": 500, "done": False},
]


def test_is_a_list():
    assert isinstance(quests, list), "quests should be a list"


def test_five_quests():
    assert len(quests) == 5, f"quests should contain 5 quests, but has {len(quests)}"


def test_each_quest_has_keys():
    for quest in quests:
        assert isinstance(quest, dict) and set(quest) == {"title", "reward", "done"}, f"Each quest needs exactly the keys title, reward and done. Problem with: {quest!r}"


def test_values():
    for i, (got, want) in enumerate(zip(quests, EXPECTED)):
        assert got == want, f"Quest number {i + 1} should be {want!r}, but it is {got!r}"


def test_reward_and_done_types():
    for quest in quests:
        assert isinstance(quest["reward"], int), f"The reward of {quest['title']!r} should be a number without quotes"
        assert quest["done"] is True or quest["done"] is False, f"done for {quest['title']!r} should be True or False without quotes"


def test_prints_count():
    assert OUTPUT.strip() == "Quests loaded: 5", f"The program should print 'Quests loaded: 5', got {OUTPUT.strip()!r}"
```

## Hints
- Each new quest is a dict inside the list, followed by a comma: `{"title": "...", "reward": 0, "done": False},`.
- Keep the quests in the order of the table. Copy the first line and edit it.
- `True` and `False` start with a capital letter and have no quotes.
