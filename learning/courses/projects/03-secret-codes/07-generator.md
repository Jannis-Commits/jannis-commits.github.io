---
title: Password Generator
type: code
runtime: any
check: tests
xp: 25
---
The best password is one you did not invent yourself, because humans are predictable. Let the computer roll the dice! Python's `random` module can pick random items from a string:

```python
import random

rng = random.Random(42)        # a dice-roller with a "seed"
print(rng.choice("abc"))       # picks one character
letters = ["a", "b", "c", "d"]
rng.shuffle(letters)           # shuffles the list in place
print(letters)
```

## Seeds make randomness repeatable

`random.Random(42)` creates a random number generator that starts from the **seed** `42`. The same seed always gives the **same sequence** of "random" choices. That sounds like cheating, but it is extremely useful: tests (and bug hunters) can repeat a run exactly. Without a seed, `random.Random()` starts differently every time.

Our function takes the generator as a parameter, `rng`. Callers can hand in a seeded one for repeatable results, or pass nothing to get a fresh unpredictable one.

## Do not leave it to chance

If you only pick random characters from the big pool, a password might, by bad luck, contain no digit at all, and your own checker would complain. So build it in three steps:

1. Pick **one character from each class**: a lowercase letter, an uppercase letter, a digit and a symbol.
2. Fill up to `length` with random characters from **all four classes together**.
3. **Shuffle** the list, so the guaranteed characters are not always in the first four places, and join it into a string with `"".join(chars)`.

## Task

Add **`generate_password(length=12, rng=None)`**:

- If `length` is smaller than `4`, raise a `ValueError` (the four classes would not fit).
- If `rng` is `None`, create `random.Random()`.
- Use **only** `rng` for randomness (never the plain `random.choice`), so a seeded generator gives the same password every time.
- Return a string of exactly `length` characters that has at least one lowercase letter, one uppercase letter, one digit and one symbol.

The starter has the character classes `LOWER`, `UPPER`, `DIGITS`, `SYMBOLS`.

```python starter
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
    # TODO: build a random password that contains all four character classes
    pass
```

```python solution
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
```

```python tests
import random


def _classes(pw):
    return (
        any(ch in LOWER for ch in pw),
        any(ch in UPPER for ch in pw),
        any(ch in DIGITS for ch in pw),
        any(ch in SYMBOLS for ch in pw),
    )


def test_earlier_code_still_works():
    assert caesar_encrypt("abc", 1) == "bcd", "Keep your Caesar functions"
    assert check_password("Tr0ub4dor&3") == (5, []), "Keep check_password"


def test_length():
    for length in (4, 5, 8, 12, 30):
        pw = generate_password(length, random.Random(1))
        assert isinstance(pw, str), "generate_password should return a string"
        assert len(pw) == length, f"generate_password({length}) should return {length} characters, got {len(pw)}"


def test_default_length_is_12():
    assert len(generate_password(rng=random.Random(5))) == 12, "The default length should be 12"
    assert len(generate_password()) == 12, "generate_password() without arguments should work and give 12 characters"


def test_only_allowed_characters():
    allowed = LOWER + UPPER + DIGITS + SYMBOLS
    pw = generate_password(60, random.Random(3))
    bad = [ch for ch in pw if ch not in allowed]
    assert bad == [], f"The password contains characters outside the four classes: {bad}"


def test_all_four_classes_every_time():
    for seed in range(300):
        for length in (4, 6, 12):
            pw = generate_password(length, random.Random(seed))
            assert _classes(pw) == (True, True, True, True), (
                f"generate_password({length}, random.Random({seed})) gave {pw!r}, which misses a character class. "
                "Pick one character from each class first!"
            )


def test_same_seed_same_password():
    a = generate_password(16, random.Random(2024))
    b = generate_password(16, random.Random(2024))
    assert a == b, "The same seed must give the same password. Use only rng for randomness"


def test_different_seeds_differ():
    passwords = {generate_password(16, random.Random(seed)) for seed in range(10)}
    assert len(passwords) >= 8, "Different seeds should give (mostly) different passwords"


def test_unseeded_works_and_is_strong():
    pw = generate_password(14)
    assert len(pw) == 14, "Without rng the length should still be right"
    assert check_password(pw) == (5, []), f"A generated 14-character password should score 5/5 with your checker, got {check_password(pw)!r} for {pw!r}"


def test_generated_passwords_pass_the_checker():
    for seed in range(100):
        pw = generate_password(10, random.Random(seed))
        got = check_password(pw)
        assert got == (5, []), f"A generated password of length 10 should score 5/5, but {pw!r} got {got!r}"


def test_too_short_raises():
    for length in (3, 0, -5):
        try:
            generate_password(length, random.Random(1))
        except ValueError:
            continue
        assert False, f"generate_password({length}) should raise a ValueError"
```

## Hints
- Start the list with `rng.choice(LOWER)`, `rng.choice(UPPER)`, `rng.choice(DIGITS)` and `rng.choice(SYMBOLS)`.
- Make a string `everything = LOWER + UPPER + DIGITS + SYMBOLS` and use a `while len(chars) < length:` loop to `append(rng.choice(everything))`.
- `rng.shuffle(chars)` shuffles the list **in place** and returns `None`, so do not write `chars = rng.shuffle(chars)`.
- Check `length` at the very top with `if length < 4:` and `raise ValueError("...")`.
