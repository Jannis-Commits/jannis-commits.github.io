---
title: Looping over Strings
type: code
runtime: any
check: tests
xp: 15
---
A `for` loop does not need `range()`. It can walk through anything that is made of parts. A string is a sequence of characters, so you can loop over it directly:

```python
for letter in "orc":
    print(letter)
```

This prints `o`, then `r`, then `c`. In every round, `letter` holds the next character.

Combine that with `if` and `in` from the strings chapter and you can inspect text letter by letter, for example to count something:

```python
word = "banana"
count = 0
for ch in word:
    if ch == "a":
        count += 1
print(count)
```

That prints `3`. It is the running-total recipe again: a counter that starts at 0 and grows by 1 for every matching character.

Keep in mind that Python compares characters exactly. `"A"` and `"a"` are different, so lowercase the text first (with `.lower()`) when capital letters should not matter.

## Task

The wizard's favourite word is `onomatopoeia`. Count its vowels (`a`, `e`, `i`, `o`, `u`) using a loop over the word. Store the result in `vowels` and print `Vowels: ` followed by the count.

Hint for the test inside the loop: `ch in "aeiou"` is true when `ch` is a vowel.

```python starter
word = "onomatopoeia"
vowels = 0

# loop over the letters of word and count the vowels

print(f"Vowels: {vowels}")
```

```python solution
word = "onomatopoeia"
vowels = 0

for ch in word:
    if ch in "aeiou":
        vowels += 1

print(f"Vowels: {vowels}")
```

```python tests
def test_vowel_count():
    assert "vowels" in globals(), "Keep a variable called vowels"
    assert vowels == 8, f"onomatopoeia has 8 vowels, but vowels is {vowels}"


def test_output():
    assert OUTPUT.strip() == "Vowels: 8", "Print exactly: Vowels: 8"
```

## Hints
- Loop with `for ch in word:`. Each `ch` is one letter.
- Inside the loop, test `if ch in "aeiou":` and add 1 to `vowels` when it matches.
- Make sure `vowels = 0` stays **above** the loop, and the final `print` is outside the loop.
