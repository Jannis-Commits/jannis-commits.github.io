---
title: Planning a Program
type: reading
runtime: any
xp: 5
---
You have learned a lot: variables, strings, loops, lists, dicts, functions, errors and files. Now it is time to put it all together into a **real program**. This is the Final Quest, and its name is the **Quest Log**: a tool that keeps track of the quests a guild member has taken, which ones are done and how much gold they earned.

## Think first, code second

Beginners often start typing immediately and end up lost. Experienced adventurers draw the map first. A good plan answers three questions:

1. **What data do I have?** Our quests: each one has a title, a reward and a done-or-not flag.
2. **What can I do with it?** Add a quest, find a quest, finish a quest, add up the rewards.
3. **What should the user see?** A tidy report, and the log saved to a file so it survives.

## Our plan

We will build the Quest Log in four steps, and each lesson grows the code from the one before:

| Lesson | Step | Tools you will use |
|---|---|---|
| Quest Log Data | Store the quests | a list of dicts |
| Quest Log Functions | Add, find, finish and total quests | functions, loops, `raise` |
| The Report | Turn the data into text and a file | strings, `with open(...)` |
| Final Boss | Save, load and a finished program | files, `try` / `except` |

A single quest will be a dict, and the whole log is a list of them:

```python
{"title": "Slay the Slime", "reward": 50, "done": True}
```

## Habits of a good builder

- **Small functions.** Each one does one job and has a clear name.
- **Test as you go.** Run the program after every small change, not after fifty lines.
- **Read the error.** The last line of the traceback and the line number tell you where to look.
- **Print to peek.** When you are unsure what a variable holds, `print()` it.

Ready? Open the Quest Log.
