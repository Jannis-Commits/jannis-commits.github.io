---
title: The Caesar Cipher
type: code
runtime: any
check: tests
xp: 20
---
Julius Caesar is said to have hidden his messages by **shifting every letter** a few places along the alphabet. With a shift of 3, `A` becomes `D`, `B` becomes `E`, and `Z` wraps around to `C`:

```text
plain:   A B C D E ... X Y Z
secret:  D E F G H ... A B C
```

So `"Hello"` turns into `"Khoor"`. To read the message again, you shift every letter **back** by the same amount.

## Two tools you need

`ord()` turns a character into its number, `chr()` turns a number back into a character:

```python
print(ord("a"))   # 97
print(chr(100))   # d
```

The letters `a` to `z` are the numbers 97 to 122. If you subtract `ord("a")` you get a position from 0 to 25. To wrap around the end of the alphabet, use the **modulo** operator `%`:

```python
position = ord("y") - ord("a")      # 24
new_position = (position + 3) % 26  # 1, which is "b"
print(chr(new_position + ord("a"))) # b
```

## Task

Write three functions:

- **`shift_char(ch, shift)`** shifts a single character. Lowercase letters stay lowercase and uppercase letters stay uppercase. Anything that is not a letter (spaces, digits, punctuation) is returned unchanged. The shift may be negative or larger than 26.
- **`caesar_encrypt(text, shift)`** shifts every character of `text`.
- **`caesar_decrypt(text, shift)`** undoes an encryption made with the same shift.

```python starter
def shift_char(ch, shift):
    # TODO: shift a lowercase or uppercase letter, return anything else unchanged
    pass


def caesar_encrypt(text, shift):
    # TODO: shift every character of text
    pass


def caesar_decrypt(text, shift):
    # TODO: undo caesar_encrypt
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
```

```python tests
def test_shift_char_lowercase():
    assert shift_char("a", 3) == "d", 'shift_char("a", 3) should return "d"'
    assert shift_char("m", 1) == "n", 'shift_char("m", 1) should return "n"'


def test_shift_char_wraps_around():
    assert shift_char("z", 1) == "a", 'shift_char("z", 1) should wrap around to "a"'
    assert shift_char("y", 3) == "b", 'shift_char("y", 3) should return "b"'


def test_shift_char_keeps_case():
    assert shift_char("A", 3) == "D", 'shift_char("A", 3) should return "D" (uppercase stays uppercase)'
    assert shift_char("Z", 1) == "A", 'shift_char("Z", 1) should return "A"'


def test_shift_char_leaves_other_characters():
    for ch in " !,.7-\n":
        assert shift_char(ch, 5) == ch, f"shift_char({ch!r}, 5) should return the character unchanged"


def test_shift_char_big_and_negative_shifts():
    assert shift_char("a", 26) == "a", "A shift of 26 is a full circle, so shift_char('a', 26) should be 'a'"
    assert shift_char("a", 29) == "d", "A shift of 29 behaves like a shift of 3"
    assert shift_char("d", -3) == "a", 'shift_char("d", -3) should return "a"'
    assert shift_char("a", -1) == "z", 'shift_char("a", -1) should wrap back to "z"'


def test_encrypt_classic():
    assert caesar_encrypt("Hello, World!", 3) == "Khoor, Zruog!", 'caesar_encrypt("Hello, World!", 3) should return "Khoor, Zruog!"'
    assert caesar_encrypt("Attack at dawn!", 3) == "Dwwdfn dw gdzq!", 'caesar_encrypt("Attack at dawn!", 3) should return "Dwwdfn dw gdzq!"'


def test_encrypt_other_shifts():
    assert caesar_encrypt("abc xyz", 13) == "nop klm", 'caesar_encrypt("abc xyz", 13) should return "nop klm"'
    assert caesar_encrypt("Hello", 0) == "Hello", "A shift of 0 should change nothing"
    assert caesar_encrypt("Hello", 26) == "Hello", "A shift of 26 should change nothing"
    assert caesar_encrypt("Hello", -1) == "Gdkkn", 'caesar_encrypt("Hello", -1) should return "Gdkkn"'


def test_encrypt_empty_and_symbols():
    assert caesar_encrypt("", 5) == "", "Encrypting an empty string should give an empty string"
    assert caesar_encrypt("1234 !?", 5) == "1234 !?", "Digits and punctuation must stay as they are"


def test_decrypt():
    assert caesar_decrypt("Khoor, Zruog!", 3) == "Hello, World!", 'caesar_decrypt("Khoor, Zruog!", 3) should return "Hello, World!"'
    assert caesar_decrypt("nop klm", 13) == "abc xyz", 'caesar_decrypt("nop klm", 13) should return "abc xyz"'


def test_round_trip():
    message = "Meet me at the Old Bridge at midnight, 9pm sharp!"
    for shift in (1, 3, 13, 25, 40, -7):
        secret = caesar_encrypt(message, shift)
        assert caesar_decrypt(secret, shift) == message, f"Decrypting after encrypting with shift {shift} should give the original message back"
```

## Hints
- Handle lowercase and uppercase in two separate `if` branches. In each one, subtract `ord("a")` (or `ord("A")`), add the shift, apply `% 26`, and add the starting point back before calling `chr()`.
- In Python, `%` with a negative number still gives a result from 0 to 25, so negative shifts work with no extra code.
- `caesar_encrypt`: start with `result = ""`, loop over the characters and add `shift_char(ch, shift)` to `result`.
- Decrypting is just encrypting in the other direction. What shift would undo a shift of 3?
