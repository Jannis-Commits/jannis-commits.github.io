---
title: "Boss: Word Frequency Spell"
type: code
runtime: any
check: tests
xp: 40
boss: true
---
An old spellbook has surfaced, and the Archmage wants to know which words appear most often in it. That is the job for the **Word Frequency Spell**, and you will cast it with dicts, sets, loops and string methods.

The pieces you will need:

```python
text = "Go GO go"
words = text.lower().split()     # ['go', 'go', 'go']
```

`lower()` makes everything lowercase (so `The` and `the` count as one word) and `split()` cuts the text into a list of words.

## Task

Using the `text` already in the starter, build:

1. `words`: the list of lowercase words.
2. `freq`: a dict that maps every word to the number of times it appears.
3. `unique_words`: a **set** of the different words.
4. `top_word`: the word that appears most often (there is a single clear winner in the text).

Then print one line per word in **alphabetical order**, in the form `word: count`, and finish with a line `Most common: <top_word>`. For example, for the text `"Go go stop"` the output would be:

```text
go: 2
stop: 1
Most common: go
```

Hint for alphabetical order: `sorted(freq)` gives you the keys in sorted order.

```python starter
text = "The dragon guards the gold and the Dragon sleeps on the gold"

words = []
freq = {}
unique_words = set()
top_word = ""

# 1. split the text into lowercase words
# 2. count them in freq
# 3. fill unique_words
# 4. find top_word
# 5. print the report
```

```python solution
text = "The dragon guards the gold and the Dragon sleeps on the gold"

words = text.lower().split()

freq = {}
for word in words:
    freq[word] = freq.get(word, 0) + 1

unique_words = set(words)

top_word = ""
best = 0
for word, count in freq.items():
    if count > best:
        best = count
        top_word = word

for word in sorted(freq):
    print(f"{word}: {freq[word]}")
print(f"Most common: {top_word}")
```

```python tests
def _expected_freq():
    result = {}
    for w in text.lower().split():
        result[w] = result.get(w, 0) + 1
    return result


def test_words():
    assert words == text.lower().split(), "words should be text.lower().split()"


def test_freq():
    assert freq == _expected_freq(), f"freq is wrong. Expected {_expected_freq()}, got {freq}"


def test_unique_words_is_a_set():
    assert isinstance(unique_words, set), "unique_words should be a set (use set(words))"
    assert unique_words == set(_expected_freq()), "unique_words should hold each different word once"


def test_top_word():
    exp = _expected_freq()
    best = max(exp, key=exp.get)
    assert top_word == best, f"top_word should be the most frequent word ({best!r}), got {top_word!r}"


def test_report():
    exp = _expected_freq()
    lines = OUTPUT.strip().splitlines()
    want = [f"{w}: {exp[w]}" for w in sorted(exp)] + ["Most common: " + max(exp, key=exp.get)]
    assert lines == want, "The printed report should be 'word: count' lines in alphabetical order, then 'Most common: <word>'. Expected:\n" + "\n".join(want)
```

## Hints
- `words = text.lower().split()` does step 1 in one line. `unique_words = set(words)` does step 3.
- Count with the pattern `freq[word] = freq.get(word, 0) + 1` inside a `for word in words:` loop.
- For the top word: keep two variables, `top_word` and `best` (the highest count so far). Loop over `freq.items()` and update both when a count beats `best`.
- Print with `for word in sorted(freq):` and an f-string like `f"{word}: {freq[word]}"`.
