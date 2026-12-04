---
title: Nested Decisions
type: code
runtime: any
check: stdout
xp: 15
---
A decision can sit **inside** another decision. This is called **nesting**. The inner `if` only gets asked when the outer one was true:

```python
has_ticket = True
is_vip = False

if has_ticket:
    print("Ticket checked")
    if is_vip:
        print("Take the golden seat")
    else:
        print("Take a normal seat")
else:
    print("No ticket, no show")
```

Every extra level of nesting means 4 more spaces of indentation. Python reads the indentation to see which block each line belongs to, so keep your spaces tidy. In the example, the `else` lined up with the inner `if` belongs to the inner one, and the `else` at the far left belongs to the outer one.

Nesting is powerful, but deep nesting is hard to read. Often `and` can replace a nested `if`. Use nesting when the inner question really only makes sense after the outer answer, or when each branch needs a different message.

## Task

The vault only opens for strong heroes who also carry the key. Given `level = 12` and `has_key = False`, print:

- If `level` is at least 10: print `You are strong enough`. Then, **inside** that block, check the key: print `The vault opens` if the hero has it, or `But the vault is locked` if not.
- If `level` is lower than 10: print `Come back stronger`.

```text
You are strong enough
But the vault is locked
```

```python starter
level = 12
has_key = False

# outer decision on the level, inner decision on the key
```

```python solution
level = 12
has_key = False

if level >= 10:
    print("You are strong enough")
    if has_key:
        print("The vault opens")
    else:
        print("But the vault is locked")
else:
    print("Come back stronger")
```

```text expected
You are strong enough
But the vault is locked
```

## Hints
- The outer shape is `if level >= 10:` ... `else:` with `Come back stronger` in the `else`.
- Inside the outer `if`, first print `You are strong enough`, then start a new `if has_key:` indented by 4 more spaces.
- The inner `else:` must line up with the inner `if`, 4 spaces in from the outer `if`.
