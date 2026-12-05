---
title: Finish the Project
type: code
runtime: any
check: tests
xp: 80
boss: true
---
All the spells are ready: ciphers, a cracker, a strength checker and a generator. The final step is to give them a **front door**, a menu that anyone can use without touching your code. This is the **Cipher Toolkit**.

## How a menu program works

A menu program is a **loop** that keeps asking until the user says stop:

```python
while True:
    print("1) Greet   q) Quit")
    choice = input("Choose: ").strip().lower()
    if choice == "q":
        break
    elif choice == "1":
        print("Hello!")
    else:
        print("Unknown choice:", choice)
```

Everything interactive belongs inside a function called `main()`, started by this guard at the very bottom of the file:

```python
if __name__ == "__main__":
    main()
```

The guard means "only run the menu when this file is the program". Your functions stay easy to import and test.

The **stdin box** below the editor plays the part of the keyboard: every line in it is the answer to one `input()` call, in order. The box in this lesson ends with `q`, so the loop stops cleanly. If the input runs out before that, `input()` raises an `EOFError`, which is why a good menu always has a way out.

## Task

Write `main()`. It repeats this until the user quits:

1. Print the `MENU` (it is in the starter), then read the choice with `input("Choose: ")`. Ignore spaces around it and accept `Q` as well as `q`.
2. Then do what the choice says:

| Choice | Prompts (in this order) | Output |
|---|---|---|
| `1` / `2` | `Text: ` then `Shift: ` | `Result: ` and the encrypted / decrypted text |
| `3` / `4` | `Text: ` then `Key: ` | `Result: ` and the encrypted / decrypted text |
| `5` | `Ciphertext: ` | `Cracked! The shift was N`, then `Message: ` and the text |
| `6` | `Password: ` | `Score: S/5 (label)`, then one line `- reason` per reason |
| `7` | `Length: ` | `Your new password: ` and the password |
| `q` or `quit` | none | `Farewell, codebreaker!`, then the loop ends |
| anything else | none | `Unknown choice: ` and the choice |

Two mistakes must **not** crash the program. If the shift is not a whole number, print `Shift must be a whole number.` and go back to the menu. If the length is not a whole number or is too small, print `Length must be a whole number, 4 or more.` and go back to the menu.

Use `print("Result:", text)` and similar: `print` puts a space between its arguments for you.

```python starter
MENU = """=== CIPHER TOOLKIT ===
1) Caesar encrypt
2) Caesar decrypt
3) Vigenère encrypt
4) Vigenère decrypt
5) Crack a Caesar message
6) Check a password
7) Generate a password
q) Quit"""


import random

LOWER = "abcdefghijklmnopqrstuvwxyz"
UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
DIGITS = "0123456789"
SYMBOLS = "!@#$%^&*?-_"


COMMON_PASSWORDS = {
    "password", "123456", "12345678", "qwerty", "abc123", "letmein", "dragon",
    "111111", "iloveyou", "admin", "welcome", "password1", "password123",
    "monkey", "sunshine",
}


ENGLISH_FREQ = {
    "a": 8.167, "b": 1.492, "c": 2.782, "d": 4.253, "e": 12.702, "f": 2.228,
    "g": 2.015, "h": 6.094, "i": 6.966, "j": 0.153, "k": 0.772, "l": 4.025,
    "m": 2.406, "n": 6.749, "o": 7.507, "p": 1.929, "q": 0.095, "r": 5.987,
    "s": 6.327, "t": 9.056, "u": 2.758, "v": 0.978, "w": 2.360, "x": 0.150,
    "y": 1.974, "z": 0.074,
}


def shift_char(ch, shift):
    if "a" <= ch <= "z":
        return chr((ord(ch) - ord("a") + shift) % 26 + ord("a"))
    if "A" <= ch <= "Z":
        return chr((ord(ch) - ord("A") + shift) % 26 + ord("A"))
    return ch


def caesar_encrypt(text, shift):
    result = ""
    for ch in text:
        result += shift_char(ch, shift)
    return result


def caesar_decrypt(text, shift):
    return caesar_encrypt(text, -shift)


def key_shifts(key):
    return [ord(k.lower()) - ord("a") for k in key if k.isalpha()]


def vigenere_encrypt(text, key):
    shifts = key_shifts(key)
    result = ""
    used = 0
    for ch in text:
        if ch.isalpha():
            result += shift_char(ch, shifts[used % len(shifts)])
            used += 1
        else:
            result += ch
    return result


def vigenere_decrypt(text, key):
    shifts = key_shifts(key)
    result = ""
    used = 0
    for ch in text:
        if ch.isalpha():
            result += shift_char(ch, -shifts[used % len(shifts)])
            used += 1
        else:
            result += ch
    return result


def count_letters(text):
    counts = {}
    for ch in text.lower():
        if "a" <= ch <= "z":
            counts[ch] = counts.get(ch, 0) + 1
    return counts


def top_letters(text, n):
    counts = count_letters(text)
    order = sorted(counts, key=lambda ch: (-counts[ch], ch))
    return order[:n]


def most_common_letter(text):
    best = top_letters(text, 1)
    if len(best) == 0:
        return None
    return best[0]

def english_score(text):
    score = 0.0
    for ch in text.lower():
        if ch in ENGLISH_FREQ:
            score += ENGLISH_FREQ[ch]
    return score


def crack_caesar(ciphertext):
    best_shift = 0
    best_text = ciphertext
    best_score = -1
    for shift in range(26):
        candidate = caesar_decrypt(ciphertext, shift)
        score = english_score(candidate)
        if score > best_score:
            best_shift = shift
            best_text = candidate
            best_score = score
    return best_shift, best_text

def check_password(password):
    if password.lower() in COMMON_PASSWORDS:
        return 0, ["too common"]
    reasons = []
    if len(password) < 8:
        reasons.append("too short")
    if not any(ch.islower() for ch in password):
        reasons.append("no lowercase letter")
    if not any(ch.isupper() for ch in password):
        reasons.append("no uppercase letter")
    if not any(ch.isdigit() for ch in password):
        reasons.append("no digit")
    if not any(not ch.isalnum() for ch in password):
        reasons.append("no symbol")
    return 5 - len(reasons), reasons


def strength_label(score):
    if score <= 2:
        return "weak"
    if score <= 4:
        return "okay"
    return "strong"

def generate_password(length=12, rng=None):
    if length < 4:
        raise ValueError("password must be at least 4 characters long")
    if rng is None:
        rng = random.Random()
    chars = [
        rng.choice(LOWER),
        rng.choice(UPPER),
        rng.choice(DIGITS),
        rng.choice(SYMBOLS),
    ]
    everything = LOWER + UPPER + DIGITS + SYMBOLS
    while len(chars) < length:
        chars.append(rng.choice(everything))
    rng.shuffle(chars)
    return "".join(chars)

def main():
    # TODO: the menu loop. Print MENU, read a choice, and handle 1-7 and q
    pass


if __name__ == "__main__":
    main()
```

```python solution
MENU = """=== CIPHER TOOLKIT ===
1) Caesar encrypt
2) Caesar decrypt
3) Vigenère encrypt
4) Vigenère decrypt
5) Crack a Caesar message
6) Check a password
7) Generate a password
q) Quit"""


import random

LOWER = "abcdefghijklmnopqrstuvwxyz"
UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
DIGITS = "0123456789"
SYMBOLS = "!@#$%^&*?-_"


COMMON_PASSWORDS = {
    "password", "123456", "12345678", "qwerty", "abc123", "letmein", "dragon",
    "111111", "iloveyou", "admin", "welcome", "password1", "password123",
    "monkey", "sunshine",
}


ENGLISH_FREQ = {
    "a": 8.167, "b": 1.492, "c": 2.782, "d": 4.253, "e": 12.702, "f": 2.228,
    "g": 2.015, "h": 6.094, "i": 6.966, "j": 0.153, "k": 0.772, "l": 4.025,
    "m": 2.406, "n": 6.749, "o": 7.507, "p": 1.929, "q": 0.095, "r": 5.987,
    "s": 6.327, "t": 9.056, "u": 2.758, "v": 0.978, "w": 2.360, "x": 0.150,
    "y": 1.974, "z": 0.074,
}


def shift_char(ch, shift):
    if "a" <= ch <= "z":
        return chr((ord(ch) - ord("a") + shift) % 26 + ord("a"))
    if "A" <= ch <= "Z":
        return chr((ord(ch) - ord("A") + shift) % 26 + ord("A"))
    return ch


def caesar_encrypt(text, shift):
    result = ""
    for ch in text:
        result += shift_char(ch, shift)
    return result


def caesar_decrypt(text, shift):
    return caesar_encrypt(text, -shift)


def key_shifts(key):
    return [ord(k.lower()) - ord("a") for k in key if k.isalpha()]


def vigenere_encrypt(text, key):
    shifts = key_shifts(key)
    result = ""
    used = 0
    for ch in text:
        if ch.isalpha():
            result += shift_char(ch, shifts[used % len(shifts)])
            used += 1
        else:
            result += ch
    return result


def vigenere_decrypt(text, key):
    shifts = key_shifts(key)
    result = ""
    used = 0
    for ch in text:
        if ch.isalpha():
            result += shift_char(ch, -shifts[used % len(shifts)])
            used += 1
        else:
            result += ch
    return result


def count_letters(text):
    counts = {}
    for ch in text.lower():
        if "a" <= ch <= "z":
            counts[ch] = counts.get(ch, 0) + 1
    return counts


def top_letters(text, n):
    counts = count_letters(text)
    order = sorted(counts, key=lambda ch: (-counts[ch], ch))
    return order[:n]


def most_common_letter(text):
    best = top_letters(text, 1)
    if len(best) == 0:
        return None
    return best[0]

def english_score(text):
    score = 0.0
    for ch in text.lower():
        if ch in ENGLISH_FREQ:
            score += ENGLISH_FREQ[ch]
    return score


def crack_caesar(ciphertext):
    best_shift = 0
    best_text = ciphertext
    best_score = -1
    for shift in range(26):
        candidate = caesar_decrypt(ciphertext, shift)
        score = english_score(candidate)
        if score > best_score:
            best_shift = shift
            best_text = candidate
            best_score = score
    return best_shift, best_text

def check_password(password):
    if password.lower() in COMMON_PASSWORDS:
        return 0, ["too common"]
    reasons = []
    if len(password) < 8:
        reasons.append("too short")
    if not any(ch.islower() for ch in password):
        reasons.append("no lowercase letter")
    if not any(ch.isupper() for ch in password):
        reasons.append("no uppercase letter")
    if not any(ch.isdigit() for ch in password):
        reasons.append("no digit")
    if not any(not ch.isalnum() for ch in password):
        reasons.append("no symbol")
    return 5 - len(reasons), reasons


def strength_label(score):
    if score <= 2:
        return "weak"
    if score <= 4:
        return "okay"
    return "strong"

def generate_password(length=12, rng=None):
    if length < 4:
        raise ValueError("password must be at least 4 characters long")
    if rng is None:
        rng = random.Random()
    chars = [
        rng.choice(LOWER),
        rng.choice(UPPER),
        rng.choice(DIGITS),
        rng.choice(SYMBOLS),
    ]
    everything = LOWER + UPPER + DIGITS + SYMBOLS
    while len(chars) < length:
        chars.append(rng.choice(everything))
    rng.shuffle(chars)
    return "".join(chars)

def main():
    while True:
        print(MENU)
        try:
            choice = input("Choose: ").strip().lower()
        except EOFError:
            break
        if choice in ("q", "quit"):
            print("Farewell, codebreaker!")
            break
        elif choice in ("1", "2"):
            text = input("Text: ")
            try:
                shift = int(input("Shift: "))
            except ValueError:
                print("Shift must be a whole number.")
                continue
            if choice == "1":
                print("Result:", caesar_encrypt(text, shift))
            else:
                print("Result:", caesar_decrypt(text, shift))
        elif choice in ("3", "4"):
            text = input("Text: ")
            key = input("Key: ")
            if not any(ch.isalpha() for ch in key):
                print("The key needs at least one letter.")
                continue
            if choice == "3":
                print("Result:", vigenere_encrypt(text, key))
            else:
                print("Result:", vigenere_decrypt(text, key))
        elif choice == "5":
            text = input("Ciphertext: ")
            shift, plain = crack_caesar(text)
            print("Cracked! The shift was", shift)
            print("Message:", plain)
        elif choice == "6":
            password = input("Password: ")
            score, reasons = check_password(password)
            print(f"Score: {score}/5 ({strength_label(score)})")
            for reason in reasons:
                print("-", reason)
        elif choice == "7":
            try:
                length = int(input("Length: "))
                password = generate_password(length)
            except ValueError:
                print("Length must be a whole number, 4 or more.")
                continue
            print("Your new password:", password)
        else:
            print("Unknown choice:", choice)


if __name__ == "__main__":
    main()
```

```text stdin
1
Attack at dawn!
3
2
Khoor, Zruog!
3
1
hi
abc
3
ATTACKATDAWN
LEMON
4
LXFOPVEFRNHR
LEMON
5
Tlla tl ha aol vsk zavul iypknl ha tpkupnoa.
6
hunter2
6
Tr0ub4dor&3
7
12
7
two
x
q
```

```python tests
def test_earlier_code_still_works():
    assert caesar_encrypt("Hello, World!", 3) == "Khoor, Zruog!", "Keep caesar_encrypt"
    assert vigenere_decrypt("LXFOPVEFRNHR", "LEMON") == "ATTACKATDAWN", "Keep the Vigenère functions"
    assert most_common_letter("banana") == "a", "Keep the letter counting functions"
    assert crack_caesar("Wkh txlfn eurzq ira mxpsv ryhu wkh odcb grj.")[0] == 3, "Keep crack_caesar"
    assert check_password("hunter2")[0] == 2, "Keep check_password"
    assert len(generate_password(10)) == 10, "Keep generate_password"


def _lines():
    return OUTPUT.splitlines()


def test_menu_is_shown_and_loop_ends():
    lines = _lines()
    assert "=== CIPHER TOOLKIT ===" in lines, "Print the MENU at the start of every round"
    assert lines.count("=== CIPHER TOOLKIT ===") >= 10, "The menu should be printed again before every choice. The stdin box makes 12 choices"
    assert lines[-1] == "Farewell, codebreaker!", f"The last line should be 'Farewell, codebreaker!', got {lines[-1]!r}. Does 'q' break out of the loop?"


def test_caesar_choices():
    lines = _lines()
    assert "Result: Dwwdfn dw gdzq!" in lines, "Choice 1 with 'Attack at dawn!' and shift 3 should print 'Result: Dwwdfn dw gdzq!'"
    assert "Result: Hello, World!" in lines, "Choice 2 with 'Khoor, Zruog!' and shift 3 should print 'Result: Hello, World!'"


def test_bad_shift_does_not_crash():
    lines = _lines()
    assert "Shift must be a whole number." in lines, "A shift like 'abc' should print 'Shift must be a whole number.' instead of crashing"
    assert lines[-1] == "Farewell, codebreaker!", "After the bad shift the program should carry on until 'q'"


def test_vigenere_choices():
    lines = _lines()
    assert "Result: LXFOPVEFRNHR" in lines, "Choice 3 with ATTACKATDAWN and key LEMON should print 'Result: LXFOPVEFRNHR'"
    assert "Result: ATTACKATDAWN" in lines, "Choice 4 with LXFOPVEFRNHR and key LEMON should print 'Result: ATTACKATDAWN'"


def test_crack_choice():
    lines = _lines()
    assert "Cracked! The shift was 7" in lines, "Choice 5 should print 'Cracked! The shift was 7' for the secret message in the stdin box"
    assert "Message: Meet me at the old stone bridge at midnight." in lines, "Choice 5 should print 'Message: ' followed by the cracked text"


def test_password_check_choice():
    lines = _lines()
    assert "Score: 2/5 (weak)" in lines, "Choice 6 with 'hunter2' should print 'Score: 2/5 (weak)'"
    i = lines.index("Score: 2/5 (weak)")
    assert lines[i + 1:i + 4] == ["- too short", "- no uppercase letter", "- no symbol"], f"Each reason should be printed on its own line starting with '- '. Got {lines[i + 1:i + 4]}"
    assert "Score: 5/5 (strong)" in lines, "Choice 6 with 'Tr0ub4dor&3' should print 'Score: 5/5 (strong)'"
    j = lines.index("Score: 5/5 (strong)")
    assert not lines[j + 1].startswith("- "), "A strong password has no reasons, so no '- ' lines should follow its score"


def test_generator_choice():
    lines = _lines()
    made = [ln for ln in lines if ln.startswith("Your new password: ")]
    assert len(made) == 1, f"Exactly one password should be generated (the second attempt, 'two', is an error). Found {len(made)}"
    pw = made[0][len("Your new password: "):]
    assert len(pw) == 12, f"The password should have the 12 characters that were asked for, got {len(pw)}: {pw!r}"
    assert check_password(pw) == (5, []), f"The generated password should score 5/5, got {check_password(pw)!r}"
    assert "Length must be a whole number, 4 or more." in lines, "A length like 'two' should print 'Length must be a whole number, 4 or more.'"


def test_unknown_choice():
    assert "Unknown choice: x" in _lines(), "A choice like 'x' should print 'Unknown choice: x'"


def test_main_with_other_input():
    import builtins, contextlib, io
    answers = iter([" Q "])
    saved = builtins.input
    builtins.input = lambda prompt="": next(answers)
    buf = io.StringIO()
    try:
        with contextlib.redirect_stdout(buf):
            main()
    finally:
        builtins.input = saved
    assert buf.getvalue().strip().endswith("Farewell, codebreaker!"), "' Q ' (capital, with spaces) should quit the program too"
    answers = iter(["quit"])
    builtins.input = lambda prompt="": next(answers)
    buf = io.StringIO()
    try:
        with contextlib.redirect_stdout(buf):
            main()
    finally:
        builtins.input = saved
    assert buf.getvalue().strip().endswith("Farewell, codebreaker!"), "'quit' should quit the program too"
```

## Hints
- Shape: `while True:` → `print(MENU)` → `choice = input("Choose: ").strip().lower()` → `if choice in ("q", "quit"): print(...); break` → one `elif` per menu item → a final `else:` for unknown choices.
- For choices 1 and 2, read both lines first. Wrap `int(input("Shift: "))` in `try:` / `except ValueError:`, print the message and use `continue` to jump back to the menu.
- Choice 5: `shift, plain = crack_caesar(text)`. Choice 6: `score, reasons = check_password(password)`, then `print(f"Score: {score}/5 ({strength_label(score)})")` and a `for reason in reasons:` loop.
- Choice 7: put both `int(input("Length: "))` and `generate_password(length)` inside the same `try:`, because both can raise a `ValueError`.
- Short on time? Get `q` and choices 1 and 2 working first, and run again. Add one `elif` at a time.
