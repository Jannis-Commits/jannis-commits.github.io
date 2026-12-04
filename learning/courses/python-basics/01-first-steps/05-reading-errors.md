---
title: Reading Error Messages
type: code
runtime: any
check: stdout
xp: 15
---
Everyone makes mistakes, even the Archmage. When Python cannot understand your code, it stops and tells you what went wrong. That message is not scolding you; it is a map to the problem.

An error message tells you three things:

- **The kind of error**, for example `SyntaxError` (the code is not written correctly) or `NameError` (Python does not know a name).
- **A description**, such as `name 'prnt' is not defined`.
- **The line number** where Python got stuck. Look at that line, and sometimes the one just above it.

```python
prnt("Hello")
```

Run that and Python answers `NameError: name 'prnt' is not defined`. It has never heard of `prnt`, because the spell is spelled `print`.

Errors come **one at a time**. Python stops at the first problem it finds, so after you fix one, a new one may show up. That is normal progress, not failure.

## Task

This program is cursed with two bugs. Run it, read the error, fix it, and run again until it prints:

```text
The guild gate is open
Welcome, adventurer!
```

```python starter
prnt("The guild gate is open")
print("Welcome, adventurer!)
```

```python solution
print("The guild gate is open")
print("Welcome, adventurer!")
```

```text expected
The guild gate is open
Welcome, adventurer!
```

## Hints
- The first error mentions line 2 and an *unterminated string*. A string must start **and** end with a quote.
- After that is fixed, a `NameError` appears. Which word on line 1 is misspelled?
- Fix one bug, press Run, and read the new message before changing anything else.
