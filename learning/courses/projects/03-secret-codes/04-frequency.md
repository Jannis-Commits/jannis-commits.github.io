---
title: Counting Letters
type: code
runtime: any
check: tests
xp: 20
---
A code-breaker's best friend is a **tally**. In English some letters are everywhere (`e`, `t`, `a`) and others are rare (`q`, `z`, `x`). Count the letters in a secret message and the patterns give the code away.

Counting things is a job for a **dictionary**: the letter is the key and the count is the value.

```python
counts = {}
for ch in "banana":
    counts[ch] = counts.get(ch, 0) + 1
print(counts)   # {'b': 1, 'a': 3, 'n': 2}
```

`counts.get(ch, 0)` gives the current count, or `0` if the letter was not seen yet.

## Picking the winner

To find the most common letter you need to sort. `sorted()` can sort by anything if you give it a `key` function. A tiny nameless function is written with `lambda`:

```python
counts = {"b": 1, "a": 3, "n": 2}
order = sorted(counts, key=lambda ch: counts[ch])
print(order)    # ['b', 'n', 'a']  (fewest first)
```

Sorting a **tuple** sorts by the first item, then the second, and so on. Putting a minus sign in front of the count sorts the biggest counts first, and the letter itself breaks ties alphabetically:

```python
order = sorted(counts, key=lambda ch: (-counts[ch], ch))
print(order)    # ['a', 'n', 'b']
```

## Task

Add three functions. Only **letters** count, and `"E"` and `"e"` are the same letter, so work in lowercase.

- **`count_letters(text)`** returns a dict such as `{"h": 1, "e": 1, "l": 3, ...}`. Letters that do not appear are not in the dict.
- **`most_common_letter(text)`** returns the most common letter, or `None` if the text has no letters. On a tie, the letter that comes first in the alphabet wins.
- **`top_letters(text, n)`** returns a list of the `n` most common letters, most common first, ties in alphabetical order. If there are fewer than `n` different letters, return them all.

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
    # TODO: count each letter (lowercase), ignore everything else
    pass


def most_common_letter(text):
    # TODO: the most common letter, or None
    pass


def top_letters(text, n):
    # TODO: the n most common letters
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
```

```python tests
def test_earlier_code_still_works():
    assert caesar_encrypt("abc", 1) == "bcd", "Keep your Caesar functions"
    assert vigenere_encrypt("ATTACKATDAWN", "LEMON") == "LXFOPVEFRNHR", "Keep your Vigenère functions"


def test_count_letters_basic():
    got = count_letters("Hello, World!")
    want = {"h": 1, "e": 1, "l": 3, "o": 2, "w": 1, "r": 1, "d": 1}
    assert got == want, f'count_letters("Hello, World!") should return {want}, got {got}'


def test_count_letters_ignores_non_letters():
    got = count_letters("a1 b2 !? a")
    assert got == {"a": 2, "b": 1}, f"Digits, spaces and punctuation must not be counted. Expected {{'a': 2, 'b': 1}}, got {got}"


def test_count_letters_ignores_case():
    assert count_letters("AaBb") == {"a": 2, "b": 2}, "Upper and lower case should be counted as the same letter"


def test_count_letters_empty():
    assert count_letters("") == {}, "count_letters('') should return an empty dict"
    assert count_letters("1234 ?!") == {}, "A text without letters should give an empty dict"


def test_most_common_letter():
    assert most_common_letter("Hello") == "l", 'most_common_letter("Hello") should return "l"'
    assert most_common_letter("banana") == "a", 'most_common_letter("banana") should return "a"'
    assert most_common_letter("EeeE and so on") == "e", "Case should not matter: the answer here is 'e'"


def test_most_common_letter_tie_goes_alphabetical():
    assert most_common_letter("bbaa") == "a", 'On a tie the earlier letter wins: most_common_letter("bbaa") should be "a"'
    assert most_common_letter("zy") == "y", 'most_common_letter("zy") should be "y"'


def test_most_common_letter_none():
    assert most_common_letter("") is None, "most_common_letter('') should return None"
    assert most_common_letter("123 !?") is None, "A text without letters should give None"


def test_top_letters():
    got = top_letters("Hello, World!", 3)
    assert got == ["l", "o", "d"], f'top_letters("Hello, World!", 3) should return ["l", "o", "d"] (l=3, o=2, then d wins the tie of 1), got {got}'
    assert top_letters("banana", 2) == ["a", "n"], 'top_letters("banana", 2) should return ["a", "n"]'


def test_top_letters_edge_cases():
    assert top_letters("abc", 10) == ["a", "b", "c"], "Asking for more letters than exist should return all of them"
    assert top_letters("abc", 0) == [], "top_letters(text, 0) should return an empty list"
    assert top_letters("", 3) == [], "top_letters of an empty text should return an empty list"
```

## Hints
- For `count_letters`, loop over `text.lower()` and only count a character when `"a" <= ch <= "z"` (or `ch.isalpha()`). Use `counts[ch] = counts.get(ch, 0) + 1`.
- For `top_letters`, sort the dict's keys with `sorted(counts, key=lambda ch: (-counts[ch], ch))` and cut the list with `[:n]`.
- `most_common_letter` can reuse `top_letters(text, 1)`. If the list it gives back is empty, return `None`.
