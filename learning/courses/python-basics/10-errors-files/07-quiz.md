---
title: Checkpoint
type: quiz
runtime: any
xp: 10
---
Four questions on exceptions and files. Answer every one correctly to pass.

```quiz
? What happens to the lines inside a `try` block after the line that raises an exception?
- They still run, then the `except` block runs
* They are skipped, and Python jumps to the matching `except` block
- They run twice
- The program always stops with a traceback
> As soon as an exception is raised, Python leaves the `try` block and looks for a matching `except`. The remaining lines of the `try` block are skipped.
```

```quiz
? Which exception does `int("abc")` raise?
- `TypeError`
* `ValueError`
- `KeyError`
- `NameError`
> The argument has the right type (a string) but the wrong value, so Python raises a `ValueError`.
```

```quiz
? What does `open("save.txt", "w")` do if `save.txt` already contains text?
- It adds new text after the old text
- It raises a `FileExistsError`
* It erases the old content and starts with an empty file
- It opens the file read-only
> Mode `"w"` replaces the file. Use `"a"` (append) when you want to keep what is already there.
```

```quiz
? Why is `with open("save.txt") as f:` better than calling `open()` and `close()` yourself?
- It makes reading faster
- It lets you use numbers instead of strings
* The file is closed automatically, even if an error happens inside the block
- It creates the file in a different folder
> The `with` block guarantees the cleanup. You cannot forget `close()`, and a crash will not leave the file open.
```
