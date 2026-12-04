---
title: Checkpoint
type: quiz
runtime: any
xp: 10
---
Four questions about strings before the name formatter boss. Answer them all correctly to pass.

```quiz
? What is `"dragon"[1:4]`?
- `"dra"`
- `"ragon"`
* `"rag"`
- `"rago"`
> Counting from 0, the slice starts at index 1 (`r`) and stops just before index 4, so it holds the characters at 1, 2 and 3: `rag`.
```

```quiz
? After `name = "mira"` and then `name.upper()` on its own line, what is `name`?
- `"MIRA"`
* `"mira"`
- `None`
- An error occurs
> String methods never change the original. `name.upper()` returns a new string, which was thrown away here. You would need `name = name.upper()` to keep it.
```

```quiz
? What does `"Fire" in "firebolt"` give?
- `True`
* `False`
- `"Fire"`
- A `TypeError`
> Matching is case sensitive. `"Fire"` with a capital F is not found in `"firebolt"`, while `"fire"` would be.
```

```quiz
? What does `print(f"{2 + 3} gold")` show?
- `{2 + 3} gold`
- `2 + 3 gold`
* `5 gold`
- A `SyntaxError`
> Inside an f-string, anything in braces is calculated first. Without the `f` in front of the quote, the braces would be printed literally.
```
