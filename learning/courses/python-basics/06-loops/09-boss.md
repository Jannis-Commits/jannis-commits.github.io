---
title: "Boss: FizzBuzz of Doom"
type: code
runtime: any
check: tests
xp: 40
boss: true
---
In the Dungeon of Doom, the walls whisper numbers. The goblins have a game: for every number from 1 to 35, they shout a word instead of the number if it is divisible by something. This is the legendary **FizzBuzz**, with a cursed extra rule.

The rules for each number `n`:

- Divisible by **3**: the word contains `Fizz`.
- Divisible by **5**: the word contains `Buzz`.
- Divisible by **7**: the word contains `Doom`.
- Divisible by several of them: the words are glued together in that order, for example `FizzBuzz` for 15 or `FizzDoom` for 21.
- Divisible by none: print the number itself.

`n % 3 == 0` tells you that `n` is divisible by 3. A neat trick is to **build** the word in a string: start with `word = ""`, add `"Fizz"` when `n % 3 == 0`, add `"Buzz"` when `n % 5 == 0`, and so on. At the end, if the string is still empty, print the number, otherwise print the word.

## Task

Loop over the numbers 1 to 35 (inclusive) and print **one line per number** following the rules above. The output starts like this:

```text
1
2
Fizz
4
Buzz
Fizz
Doom
```

```python starter
# Boss: FizzBuzz of Doom
for n in range(1, 36):
    # build the word for this number, then print the word or the number
    print(n)
```

```python solution
# Boss: FizzBuzz of Doom
for n in range(1, 36):
    word = ""
    if n % 3 == 0:
        word += "Fizz"
    if n % 5 == 0:
        word += "Buzz"
    if n % 7 == 0:
        word += "Doom"
    if word == "":
        print(n)
    else:
        print(word)
```

```python tests
def _lines():
    return OUTPUT.strip().splitlines()


def test_35_lines():
    assert len(_lines()) == 35, f"Print one line for each number from 1 to 35 (35 lines), you printed {len(_lines())}"


def test_plain_numbers():
    lines = _lines()
    assert len(lines) >= 4, "Not enough lines yet"
    assert lines[0] == "1" and lines[1] == "2" and lines[3] == "4", "Numbers that are not divisible by 3, 5 or 7 should be printed as they are"


def test_fizz_buzz_doom():
    lines = _lines()
    assert len(lines) >= 7, "Not enough lines yet"
    assert lines[2] == "Fizz", "3 should print Fizz"
    assert lines[4] == "Buzz", "5 should print Buzz"
    assert lines[6] == "Doom", "7 should print Doom"


def test_fizzbuzz():
    lines = _lines()
    assert len(lines) >= 15, "Not enough lines yet"
    assert lines[14] == "FizzBuzz", "15 should print FizzBuzz"


def test_combos_with_doom():
    lines = _lines()
    assert len(lines) >= 35, "Not enough lines yet"
    assert lines[20] == "FizzDoom", "21 should print FizzDoom"
    assert lines[34] == "BuzzDoom", "35 should print BuzzDoom"


def test_whole_sequence():
    expected = []
    for k in range(1, 36):
        w = ("Fizz" if k % 3 == 0 else "") + ("Buzz" if k % 5 == 0 else "") + ("Doom" if k % 7 == 0 else "")
        expected.append(w or str(k))
    assert _lines() == expected, "Some lines are wrong. Check every number against the rules"
```

## Hints
- Inside the loop start with `word = ""`, then use three separate `if` statements (not `elif`) so that a number can collect several words.
- Add to the string with `word += "Fizz"`. Add `Buzz` and `Doom` the same way, in that order.
- At the end of the loop body: `if word == "":` print `n`, `else:` print `word`.
