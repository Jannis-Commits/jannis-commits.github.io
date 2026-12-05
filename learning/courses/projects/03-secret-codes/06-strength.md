---
title: Password Strength
type: code
runtime: any
check: tests
xp: 25
---
Codes hide messages, but **passwords** guard the castle gate. A good password is long, mixed, and not something a thief guesses on the first try. Let us build a checker that gives a **score** and tells the user **why** a password is weak.

## The rules

A password earns **one point** for each of these five checks:

1. at least **8 characters** long
2. contains a **lowercase** letter
3. contains an **uppercase** letter
4. contains a **digit**
5. contains a **symbol** (anything that is not a letter or a digit, like `!` or `#`)

For every check that fails, add a short reason to a list, always in this order:

`"too short"`, `"no lowercase letter"`, `"no uppercase letter"`, `"no digit"`, `"no symbol"`

So the score is `5` minus the number of reasons. There is one special rule: a password on the **common list** is the first one a thief tries. It gets a score of `0` and only one reason, `"too common"`. Compare in lowercase, so `"PassWord"` is caught too.

## Looking inside a string

`any()` answers "is at least one of these true?", which is perfect for looking for character classes:

```python
password = "Dragon7"
print(any(ch.isdigit() for ch in password))   # True
print(any(ch.isupper() for ch in password))   # True
print(any(ch.islower() for ch in "ABC"))      # False
```

A tuple lets a function hand back **two** results at once, which is what you will do here:

```python
def min_and_max(numbers):
    return min(numbers), max(numbers)

low, high = min_and_max([4, 9, 2])
```

## Task

Add:

- **`check_password(password)`** returns a tuple `(score, reasons)` as described above.
- **`strength_label(score)`** returns `"weak"` for scores 0 to 2, `"okay"` for 3 or 4, and `"strong"` for 5.

The starter has the `COMMON_PASSWORDS` set for you.

```python starter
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
    # TODO: return (score, reasons)
    pass


def strength_label(score):
    # TODO: "weak", "okay" or "strong"
    pass
```

```python solution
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
```

```python tests
def test_earlier_code_still_works():
    assert caesar_encrypt("abc", 1) == "bcd", "Keep your Caesar functions"
    assert crack_caesar(caesar_encrypt("Meet me at the old stone bridge at midnight.", 5))[0] == 5, "Keep crack_caesar"


def test_strong_password():
    got = check_password("Tr0ub4dor&3")
    assert got == (5, []), f'check_password("Tr0ub4dor&3") should return (5, []), got {got!r}'


def test_returns_tuple_with_list():
    got = check_password("abc")
    assert isinstance(got, tuple) and len(got) == 2, "check_password should return a tuple (score, reasons)"
    assert isinstance(got[1], list), "The second item should be a list of reasons"


def test_reasons_and_order():
    got = check_password("hunter2")
    want = (2, ["too short", "no uppercase letter", "no symbol"])
    assert got == want, f'check_password("hunter2") should return {want}, got {got!r}'


def test_each_single_reason():
    cases = [
        ("Abcdef1!", 5, []),
        ("Abc1!", 4, ["too short"]),
        ("ABCDEF1!", 4, ["no lowercase letter"]),
        ("abcdef1!", 4, ["no uppercase letter"]),
        ("Abcdefg!", 4, ["no digit"]),
        ("Abcdefg1", 4, ["no symbol"]),
    ]
    for pw, score, reasons in cases:
        got = check_password(pw)
        assert got == (score, reasons), f"check_password({pw!r}) should return {(score, reasons)!r}, got {got!r}"


def test_length_boundary():
    assert check_password("Abcde1!x")[0] == 5, "A password with exactly 8 characters is long enough"
    assert "too short" in check_password("Abcde1!")[1], "A password with 7 characters is too short"


def test_symbol_can_be_anything_not_alphanumeric():
    assert check_password("Abcdef1 ")[1] == [], "A space counts as a symbol"
    assert check_password("Abcdef1_")[1] == [], "An underscore counts as a symbol"


def test_common_passwords():
    assert check_password("password") == (0, ["too common"]), 'check_password("password") should return (0, ["too common"])'
    assert check_password("PassWord") == (0, ["too common"]), "The common-password check should ignore case"
    assert check_password("123456") == (0, ["too common"]), 'check_password("123456") should return (0, ["too common"])'
    assert check_password("PASSWORD123") == (0, ["too common"]), "PASSWORD123 is the common password123 in capitals"


def test_not_common_when_longer():
    assert check_password("password!")[1] != ["too common"], "'password!' is not exactly on the list, so it is judged by the normal rules"


def test_empty_password():
    got = check_password("")
    want = (0, ["too short", "no lowercase letter", "no uppercase letter", "no digit", "no symbol"])
    assert got == want, f"check_password('') should fail all five checks, got {got!r}"


def test_labels():
    assert strength_label(0) == "weak", 'strength_label(0) should be "weak"'
    assert strength_label(2) == "weak", 'strength_label(2) should be "weak"'
    assert strength_label(3) == "okay", 'strength_label(3) should be "okay"'
    assert strength_label(4) == "okay", 'strength_label(4) should be "okay"'
    assert strength_label(5) == "strong", 'strength_label(5) should be "strong"'
```

## Hints
- Check the common list first and `return 0, ["too common"]` right away, using `password.lower() in COMMON_PASSWORDS`.
- Build `reasons = []` and `append` one reason per failed check, in the order given. For example `if not any(ch.isdigit() for ch in password):`.
- A symbol is a character that is neither a letter nor a digit: `not ch.isalnum()`.
- The score is `5 - len(reasons)`. Return both values with `return score, reasons`.
