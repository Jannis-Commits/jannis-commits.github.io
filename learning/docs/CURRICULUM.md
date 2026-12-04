# PyQuest curriculum (v1)

Conventions for every lesson author: see `ARCHITECTURE.md`.
- Short lessons, one idea each. Explain with a tiny example, then a task. Aim for 120–300 words of text per lesson.
- Friendly, slightly playful fantasy-quest tone: "the guild", "spells", "quests". Keep it light, and clarity first.
- Mix of types per chapter: roughly 60% `code`, 15% `output`, 15% `quiz`, 10% `reading`. Every chapter ends with a `boss: true` code lesson that combines the chapter's ideas, worth 30–50 XP.
- XP: reading 5, quiz 10, output 10, code 10–20, boss 30–50.
- Prefer `check: tests` for function tasks and `check: stdout` for print tasks. Tests must give helpful assert messages, e.g. `assert add(2, 3) == 5, "add(2, 3) should return 5"`.
- The starter must fail the check, and the solution must pass. Only use `input()` when the lesson is about input, and always provide `text stdin`.
- No external packages in Python Basics. All Basics lessons are `runtime: any`.

## Python Basics (`python-basics`, full)

| # | Chapter id | Title | Lessons (slug: title [type]) |
|---|---|---|---|
| 1 | `01-first-steps` | First Steps | 01-welcome: Welcome, Adventurer [reading] · 02-hello: Hello, World [code] · 03-multiple-prints: Many Lines [code] · 04-comments: Comments [code] · 05-reading-errors: Reading Error Messages [code] · 06-predict-print: What Will It Print? [output] · 07-quiz: Checkpoint [quiz] · 08-boss: Boss: The Guild Banner [code, boss] |
| 2 | `02-variables` | Variables & Types | 01-variables: Naming Things [code] · 02-reassign: Changing Values [code] · 03-numbers: int and float [code] · 04-strings-intro: Text is a String [code] · 05-booleans: True and False [code] · 06-type: Asking for the Type [output] · 07-conversion: Converting Types [code] · 08-naming-rules: Naming Rules [quiz] · 09-boss: Boss: Character Sheet [code, boss] |
| 3 | `03-operators` | Math & Operators | 01-arithmetic: Arithmetic [code] · 02-division: / vs // vs % [output] · 03-power: Powers and Order [code] · 04-augmented: += and Friends [code] · 05-comparison: Comparing Values [output] · 06-quiz: Checkpoint [quiz] · 07-boss: Boss: Gold Calculator [code, boss] |
| 4 | `04-strings` | Strings | 01-fstrings: f-strings [code] · 02-concat: Joining Strings [code] · 03-indexing: Indexing [output] · 04-slicing: Slicing [code] · 05-methods: String Methods [code] · 06-len-in: len() and in [code] · 07-escape: Escapes and Multiline [code] · 08-quiz: Checkpoint [quiz] · 09-boss: Boss: Name Formatter [code, boss] |
| 5 | `05-conditionals` | Decisions | 01-if: if [code] · 02-else: else [code] · 03-elif: elif [code] · 04-logic: and, or, not [code] · 05-truthy: Truthiness [output] · 06-nested: Nested Decisions [code] · 07-input: Asking the Player [code, uses stdin] · 08-quiz: Checkpoint [quiz] · 09-boss: Boss: The Gatekeeper [code, boss] |
| 6 | `06-loops` | Loops | 01-while: while Loops [code] · 02-for-range: for and range() [code] · 03-range-steps: range() Steps [output] · 04-accumulate: Running Totals [code] · 05-break-continue: break and continue [code] · 06-loop-strings: Looping over Strings [code] · 07-nested-loops: Nested Loops [code] · 08-quiz: Checkpoint [quiz] · 09-boss: Boss: FizzBuzz of Doom [code, boss] |
| 7 | `07-lists` | Lists & Tuples | 01-lists: Making Lists [code] · 02-index-modify: Index and Modify [code] · 03-append-remove: Adding and Removing [code] · 04-loop-lists: Looping over Lists [code] · 05-list-functions: len, sum, min, max, sorted [code] · 06-slicing-lists: Slicing Lists [output] · 07-tuples: Tuples [code] · 08-comprehensions: List Comprehensions [code] · 09-quiz: Checkpoint [quiz] · 10-boss: Boss: Inventory Manager [code, boss] |
| 8 | `08-dicts-sets` | Dictionaries & Sets | 01-dicts: Dictionaries [code] · 02-dict-update: Adding and Changing Keys [code] · 03-dict-loop: Looping over Dicts [code] · 04-get: get() and Missing Keys [output] · 05-counting: Counting with Dicts [code] · 06-sets: Sets [code] · 07-quiz: Checkpoint [quiz] · 08-boss: Boss: Word Frequency Spell [code, boss] |
| 9 | `09-functions` | Functions | 01-def: Defining Functions [code] · 02-params: Parameters [code] · 03-return: Return Values [code] · 04-defaults: Default Arguments [code] · 05-scope: Scope [output] · 06-multiple-returns: Returning Several Values [code] · 07-docstrings: Docstrings [reading] · 08-quiz: Checkpoint [quiz] · 09-boss: Boss: Damage Calculator [code, boss] |
| 10 | `10-errors-files` | Errors & Files | 01-exceptions: Exceptions [reading] · 02-try-except: try / except [code] · 03-raise: Raising Errors [code] · 04-files-write: Writing Files [code] · 05-files-read: Reading Files [code] · 06-with: with Blocks [output] · 07-quiz: Checkpoint [quiz] · 08-boss: Boss: The Save File [code, boss] |
| 11 | `11-final-quest` | Final Quest | 01-plan: Planning a Program [reading] · 02-data: The Quest Log Data [code] · 03-functions: Quest Log Functions [code] · 04-report: The Report [code] · 05-boss: Final Boss: Quest Log [code, boss] |

File I/O works in both runtimes: the harness gives each run its own working dir, and Pyodide has an in-memory FS.

## Stub courses (1 chapter each in v1)

| Course id | Title | Platform | Chapter 1 (lessons) |
|---|---|---|---|
| `backend` | Backend Development | mixed | `01-http-json` HTTP & JSON: 01-what-is-a-server [reading, any] · 02-json [code, any] (`json` module) · 03-routes [code, any] (route dict dispatch) · 04-first-api [code, **pc**] (FastAPI app; `check: tests` uses `fastapi.testclient`) · 05-boss: Boss: Tavern Menu API [code, **pc**, boss] |
| `numpy` | NumPy | any | `01-arrays` Arrays: 01-why-numpy [reading] · 02-create [code] · 03-math [code] · 04-shape [output] · 05-boss: Boss: Grade Book [code, boss] |
| `data-science` | Data Science | any | `01-pandas-intro` pandas & Charts: 01-dataframes [code] · 02-select [code] · 03-group [code] · 04-plot [code] (matplotlib figure, `check: tests` on the data) · 05-boss: Boss: Dragon Sightings Report [code, boss] |
| `algorithms` | Data Structures & Algorithms | any | `01-big-o` Searching: 01-big-o [reading] · 02-linear-search [code] · 03-binary-search [code] · 04-quiz [quiz] · 05-boss: Boss: The Library Index [code, boss] |
| `automation` | Automation & CLI | mixed | `01-files-paths` Files & Paths: 01-pathlib [code, any] · 02-glob [code, any] · 03-regex [code, any] · 04-argparse [code, any] (call `main(["--name","x"])`) · 05-boss: Boss: Log Sorter [code, any, boss] |
| `pygame` | Pygame | pc | `01-first-window` Your First Window: 01-setup [reading] · 02-window [code, gui, check: manual] · 03-game-loop [code, gui, check: tests on a `update(pos, vel)` function] · 04-draw [code, gui, check: manual] · 05-boss: Boss: Bouncing Slime [code, gui, check: tests, boss] |
| `ursina` | Ursina 3D Games | pc | `01-first-scene` First Scene: 01-setup [reading] · 02-cube [code, gui, check: manual] · 03-update [code, gui, check: tests on pure logic functions] · 04-input [code, gui, check: manual] · 05-boss: Boss: Spinning Crystal [code, gui, check: tests, boss] |

GUI lessons always put the start in `if __name__ == "__main__":` (for example `app.run()` or the game loop). That way the check can import the module headlessly (`as_main: false`) and test pure functions.
