---
title: Cracking Caesar
type: code
runtime: any
check: tests
xp: 25
---
Now we switch sides and become the **code-breaker**. Someone sends you `"Wkh txlfn eurzq ira"` and you do not know the shift. A Caesar cipher has only **26 possible keys**, so you can simply try them all and look at the results:

```text
shift  0: Wkh txlfn eurzq ira
shift  1: Vjg swkeo dtqyp hqz
shift  2: Uif rvjdn csptx gpy
shift  3: The quick brown fox     <- that one is English!
```

A human spots the right line at once. A program needs a way to **score** how much a text looks like English, and this is where your letter counting comes in.

## The English score

In English, the letter `e` makes up about 12.7% of all letters and `z` only 0.07%. The starter contains the whole table as `ENGLISH_FREQ`. The score of a text is simply the sum of the table values of all its letters:

```python
print(ENGLISH_FREQ["e"])    # 12.702
print(ENGLISH_FREQ["z"])    # 0.074
```

A real sentence is full of common letters, so it scores high. Scrambled gibberish gets many rare letters, so it scores low.

## Task

Add two functions:

- **`english_score(text)`** returns the sum of `ENGLISH_FREQ[letter]` over every letter of `text`. Case does not matter, and anything that is not a letter adds nothing. An empty text scores `0`.
- **`crack_caesar(ciphertext)`** tries all 26 shifts with `caesar_decrypt`, scores each result with `english_score` and returns a tuple `(shift, plaintext)` for the best one. On a tie, the smaller shift wins. `shift` is the key that was used to **encrypt**, so `caesar_decrypt(ciphertext, shift)` gives the `plaintext`.

Cracking works best on messages of a sentence or more, because a handful of letters can be misleading.

```python starter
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
    # TODO: add up ENGLISH_FREQ[letter] for every letter in text
    pass


def crack_caesar(ciphertext):
    # TODO: try all 26 shifts, return (shift, plaintext) of the best English score
    pass
```

```python solution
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
```

```python tests
def test_earlier_code_still_works():
    assert caesar_encrypt("abc", 1) == "bcd", "Keep your Caesar functions"
    assert most_common_letter("banana") == "a", "Keep your letter counting functions"


def test_score_single_letters():
    assert abs(english_score("e") - 12.702) < 0.001, 'english_score("e") should be 12.702'
    assert abs(english_score("z") - 0.074) < 0.001, 'english_score("z") should be 0.074'


def test_score_ignores_case_and_symbols():
    assert abs(english_score("E") - 12.702) < 0.001, "Upper case letters count like lower case ones"
    assert abs(english_score("e!? 7 e") - 25.404) < 0.001, "Spaces, digits and punctuation add nothing, so two e's should give 25.404"
    assert english_score("") == 0, "An empty text should score 0"
    assert english_score("123 !?") == 0, "A text without letters should score 0"


def test_score_prefers_english():
    real = english_score("the quick brown fox")
    junk = english_score("zqx jxq vkz qjx")
    assert real > junk, "A real English sentence should score higher than gibberish made of rare letters"


def test_crack_known_messages():
    messages = [
        (3, "The quick brown fox jumps over the lazy dog."),
        (13, "Meet me at the old stone bridge at midnight."),
        (20, "Beware the dragon that sleeps beneath the mountain."),
        (7, "Attack at dawn! The king must not know."),
        (25, "Run, hide, and wait for the signal."),
    ]
    for shift, message in messages:
        secret = caesar_encrypt(message, shift)
        got = crack_caesar(secret)
        assert got == (shift, message), f"crack_caesar({secret!r}) should return ({shift}, {message!r}), got {got!r}"


def test_crack_returns_a_tuple():
    got = crack_caesar("Wkh txlfn eurzq ira mxpsv ryhu wkh odcb grj.")
    assert isinstance(got, tuple) and len(got) == 2, "crack_caesar should return a tuple (shift, plaintext)"
    assert got[0] == 3, f"The shift for this message is 3, got {got[0]!r}"


def test_crack_plain_message_has_shift_zero():
    got = crack_caesar("Gold is hidden in the cave.")
    assert got == (0, "Gold is hidden in the cave."), f"A message that is already English should give shift 0, got {got!r}"


def test_crack_without_letters():
    assert crack_caesar("1234 !?") == (0, "1234 !?"), "With no letters every shift scores the same, so the smallest shift (0) should win"
```

## Hints
- `english_score`: start with `score = 0.0`, loop over `text.lower()` and add `ENGLISH_FREQ[ch]` only when `ch in ENGLISH_FREQ`.
- `crack_caesar`: loop `for shift in range(26):`, decrypt, score, and remember the best score, shift and text in three variables (start `best_score` below zero, e.g. `-1`).
- Use `>` (not `>=`) when comparing scores, so that on a tie the earlier, smaller shift stays.
- Return the two values as `return best_shift, best_text`.
