---
title: Naming Rules
type: quiz
runtime: any
xp: 10
---
Python is strict about what counts as a valid variable name, and the community is picky about what counts as a *good* one. The rules in short:

- Names may contain letters, digits and underscores, but must **not start with a digit**.
- No spaces or dashes.
- Upper and lower case are different names, so `Gold` and `gold` are two separate variables.
- Words Python already uses, like `if`, `class` or `True`, are reserved and cannot be names.
- By convention we write names in `snake_case`: lowercase words joined by underscores.

Four questions to test your knowledge. Answer them all correctly to pass.

```quiz
? Which of these is a valid variable name?
- `2nd_hero`
- `hero-name`
- `hero name`
* `hero_name`
> Names cannot start with a digit (`2nd_hero`), and spaces or dashes are not allowed, because Python would read `hero-name` as "hero minus name". Underscores are the way to join words.
```

```quiz
? A program runs `Gold = 50` and then `print(gold)`. What happens?
- It prints `50`
- It prints `Gold`
* It stops with a `NameError`
- It prints `None`
> Variable names are case sensitive. `Gold` and `gold` are different names, and only `Gold` was ever assigned.
```

```quiz
? Which name follows the usual Python style for a hero's maximum health?
- `MaxHealth`
- `max-health`
* `max_health`
- `MAXHEALTH`
> `snake_case` is the convention. `MAXHEALTH` shouts, which is kept for values that never change, and `max-health` is not even legal.
```

```quiz
? Why does the line `class = 3` cause a `SyntaxError`?
- Because numbers cannot be stored in variables
- Because `=` can only be used once per program
* Because `class` is a reserved word that Python already uses
- Because variable names must be at least 6 letters long
> Reserved words such as `class`, `if`, `for` and `True` have special meaning in the language, so you cannot use them as variable names. Pick a different word like `hero_class`.
```
