---
title: The Vigenère Cipher
type: code
runtime: any
check: tests
xp: 20
---
A Caesar cipher uses **one** shift for the whole message, and that is its weakness. The **Vigenère cipher** (say "vizh-uh-NAIR") uses a **keyword** instead, and every letter of the keyword is its own shift: `A` means shift 0, `B` means shift 1, `C` means shift 2, and so on up to `Z` for 25.

Take the message `ATTACK` and the keyword `LEMON`. The keyword repeats under the message, and each pair gives one shifted letter:

```text
message:  A  T  T  A  C  K
keyword:  L  E  M  O  N  L     (the key starts over after the last letter)
shift:   11  4 12 14 13 11
secret:   L  X  F  O  P  V
```

You already own the machine that does the shifting: `shift_char`. The new part is picking the right shift for each letter.

## Rules for our version

- The key advances **only on letters**. Spaces, digits and punctuation pass through unchanged, and they do **not** use up a key letter.
- The case of the **message** is kept. The case of the **key** does not matter: `"LEMON"` and `"lemon"` are the same key.

A handy trick: `ord(letter.lower()) - ord("a")` turns a key letter into its shift, and `i % len(key)` makes the key repeat.

```python
key = "lemon"
for i in range(7):
    print(key[i % len(key)], end=" ")   # l e m o n l e
```

## Task

Add **`vigenere_encrypt(text, key)`** and **`vigenere_decrypt(text, key)`**. You may assume the key contains at least one letter. Ignore any non-letter characters inside the key.

Keep your Caesar functions: they are the building blocks.

```python starter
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


def vigenere_encrypt(text, key):
    # TODO: use the next key letter as the shift for every letter of text
    pass


def vigenere_decrypt(text, key):
    # TODO: undo vigenere_encrypt
    pass
```

```python solution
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
```

```python tests
def test_caesar_still_works():
    assert caesar_encrypt("Hello, World!", 3) == "Khoor, Zruog!", "Keep your caesar_encrypt from the last milestone"
    assert caesar_decrypt("Khoor, Zruog!", 3) == "Hello, World!", "Keep your caesar_decrypt from the last milestone"


def test_classic_example():
    got = vigenere_encrypt("ATTACKATDAWN", "LEMON")
    assert got == "LXFOPVEFRNHR", f'vigenere_encrypt("ATTACKATDAWN", "LEMON") should return "LXFOPVEFRNHR", got {got!r}'


def test_key_a_changes_nothing():
    assert vigenere_encrypt("Hello", "a") == "Hello", 'The key "a" means shift 0, so nothing should change'
    assert vigenere_encrypt("Hello", "aaa") == "Hello", 'The key "aaa" should change nothing'


def test_single_letter_key_is_caesar():
    assert vigenere_encrypt("Hello, World!", "d") == caesar_encrypt("Hello, World!", 3), 'A one-letter key "d" should work like a Caesar shift of 3'


def test_keeps_case_and_symbols():
    got = vigenere_encrypt("Hello, World!", "key")
    assert got == "Rijvs, Uyvjn!", f'vigenere_encrypt("Hello, World!", "key") should return "Rijvs, Uyvjn!", got {got!r}'


def test_key_waits_on_non_letters():
    got = vigenere_encrypt("Meet me at the old bridge.", "Bat")
    assert got == "Nexu mx bt mie hmd usiwhe.", f"Spaces and punctuation must not use up a key letter. Expected 'Nexu mx bt mie hmd usiwhe.', got {got!r}"


def test_key_case_does_not_matter():
    assert vigenere_encrypt("ATTACKATDAWN", "lemon") == vigenere_encrypt("ATTACKATDAWN", "LEMON"), "Upper and lower case keys should give the same result"
    assert vigenere_encrypt("ATTACKATDAWN", "LeMoN") == "LXFOPVEFRNHR", "A mixed-case key should give the same result"


def test_empty_text():
    assert vigenere_encrypt("", "key") == "", "Encrypting an empty string should give an empty string"
    assert vigenere_decrypt("", "key") == "", "Decrypting an empty string should give an empty string"


def test_decrypt():
    assert vigenere_decrypt("LXFOPVEFRNHR", "LEMON") == "ATTACKATDAWN", 'vigenere_decrypt("LXFOPVEFRNHR", "LEMON") should return "ATTACKATDAWN"'
    assert vigenere_decrypt("Rijvs, Uyvjn!", "key") == "Hello, World!", 'vigenere_decrypt("Rijvs, Uyvjn!", "key") should return "Hello, World!"'


def test_round_trip():
    message = "The dragon sleeps under the Old Mountain, 7 days from here!"
    for key in ("dragon", "a", "Zzz", "swordfish"):
        secret = vigenere_encrypt(message, key)
        assert vigenere_decrypt(secret, key) == message, f"Decrypting after encrypting with the key {key!r} should give the original message back"
```

## Hints
- Turn the key into a list of shifts first: `[ord(k.lower()) - ord("a") for k in key if k.isalpha()]`.
- Keep a counter, for example `used = 0`. For a letter, use `shifts[used % len(shifts)]` and then add 1 to `used`. For anything else, add the character as it is and leave `used` alone.
- `ch.isalpha()` tells you whether a character is a letter.
- Decrypting is the same loop as encrypting, but with a **negative** shift.
