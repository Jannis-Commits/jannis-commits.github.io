---
title: The Quest Brief
type: reading
runtime: any
xp: 5
---
The guild's messengers keep losing their scrolls to bandits. Your mission: invent **secret codes** nobody can read, learn how a clever enemy could **crack** them, and finally forge **passwords** that hold up against thieves. By the end you will own a real little toolbox, the **Cipher Toolkit**.

## What you will build

Seven milestones, and every one grows the same file:

| Milestone | New spell |
|---|---|
| The Caesar Cipher | `caesar_encrypt` and `caesar_decrypt` |
| The Vigenère Cipher | `vigenere_encrypt` and `vigenere_decrypt`, a code with a keyword |
| Counting Letters | `count_letters`, `most_common_letter`, `top_letters` |
| Cracking Caesar | `english_score` and `crack_caesar` |
| Password Strength | `check_password` and `strength_label` |
| Password Generator | `generate_password`, repeatable with `random.Random(seed)` |
| Finish the Project | a `main()` menu that ties it all together |

Each milestone starts with **your own code from the milestone before**, plus a `# TODO` marking the new part. Nothing is thrown away.

## What it will look like

When the toolkit is finished, a session looks like this (the text after each prompt is what the user typed):

```text
=== CIPHER TOOLKIT ===
1) Caesar encrypt
2) Caesar decrypt
3) Vigenère encrypt
4) Vigenère decrypt
5) Crack a Caesar message
6) Check a password
7) Generate a password
q) Quit
Choose: 1
Text: Attack at dawn!
Shift: 3
Result: Dwwdfn dw gdzq!
```

And the password checker explains *why* a password is weak:

```text
Choose: 6
Password: hunter2
Score: 2/5 (weak)
- too short
- no uppercase letter
- no symbol
```

## A word of warning

These old ciphers are wonderful puzzles, but they are **not secure**. A computer cracks a Caesar cipher in a blink, and you will write the cracker yourself. Real secrets are protected with modern, carefully tested tools, never with homemade codes. Treat this quest as a game, and as a way to learn how strings, loops and dictionaries can bend text.

Ready? Sharpen your quill and turn the page.
