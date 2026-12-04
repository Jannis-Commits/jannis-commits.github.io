---
title: Asking the Player
type: code
runtime: any
check: stdout
xp: 15
---
Until now, every value was written in the code. The `input()` function lets your program **ask** the player and wait for an answer:

```python
name = input("What is your name? ")
print("Greetings,", name)
```

The text inside the brackets is the **prompt** that appears first. Whatever the player types is returned as a string.

Important: `input()` **always** gives you a **string**, even if the player types digits. To do maths or compare numbers, convert it first with `int()` (or `float()`):

```python
age = int(input("Age? "))
if age >= 18:
    print("Welcome, grown-up")
```

Without `int()`, `"17" >= 18` would crash, because text and numbers cannot be compared.

On this platform the answers are supplied for you. When the program asks, the platform feeds it the next prepared line and shows it, just like a terminal does. In this lesson the player types `Mira` and then `17`. A real program waits for the keyboard.

## Task

Write a program that:

1. Asks `Your name? ` and stores the answer in `name`.
2. Asks `Your age? ` and stores it as a **number** in `age`.
3. Prints `Welcome, <name>!`
4. If `age` is at least 18 prints `You may enter the tavern`, otherwise prints `Only juice for you`.

With the prepared answers, the screen looks like this (the prompts and answers are on the same line):

```text
Your name? Mira
Your age? 17
Welcome, Mira!
Only juice for you
```

```text stdin
Mira
17
```

```python starter
name = input("Your name? ")
# ask for the age here and convert it with int()

print(f"Welcome, {name}!")
# decide what the hero may drink
```

```python solution
name = input("Your name? ")
age = int(input("Your age? "))

print(f"Welcome, {name}!")
if age >= 18:
    print("You may enter the tavern")
else:
    print("Only juice for you")
```

```text expected
Your name? Mira
Your age? 17
Welcome, Mira!
Only juice for you
```

## Hints
- Wrap the call in `int(...)`: `age = int(input("Your age? "))`.
- Keep the prompt text exactly as written, including the space before the closing quote.
- After the welcome line, use `if age >= 18:` with an `else:` for the two messages.
