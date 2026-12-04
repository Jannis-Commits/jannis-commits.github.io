---
title: "Boss: The Library Index"
type: code
runtime: any
check: tests
xp: 40
boss: true
---
The Great Library has grown so large that the librarians can no longer find a single scroll. Your task: build an **index** that finds titles fast, using the search skills from this chapter.

You will keep the catalogue sorted so that binary search works, and you will compare how many steps each search method needs.

## Task

Implement the class `Library`:

- `add(title)` adds a title and keeps the internal list `self.titles` **sorted** alphabetically. Duplicates are ignored (a title is stored only once).
- `find(title)` returns the index of the title in `self.titles` using **binary search** (no `in`, no `.index()`), or `-1` if it is not in the library.
- `count_steps(title)` returns how many titles the **linear search** would compare before finding the title (or all of them if missing), i.e. the index + 1, or `len(self.titles)` if missing.

Tip: `list.sort()` or `sorted()` keeps your list ordered, and the standard library's `bisect.insort(list, item)` is another neat way to insert in order. Use whichever you like.

```python starter
class Library:
    def __init__(self):
        self.titles = []

    def add(self, title):
        pass

    def find(self, title):
        pass

    def count_steps(self, title):
        pass
```

```python solution
class Library:
    def __init__(self):
        self.titles = []

    def add(self, title):
        if title not in self.titles:
            self.titles.append(title)
            self.titles.sort()

    def find(self, title):
        low, high = 0, len(self.titles) - 1
        while low <= high:
            mid = (low + high) // 2
            if self.titles[mid] == title:
                return mid
            elif self.titles[mid] < title:
                low = mid + 1
            else:
                high = mid - 1
        return -1

    def count_steps(self, title):
        index = self.find(title)
        if index == -1:
            return len(self.titles)
        return index + 1
```

```python tests
def _library():
    lib = Library()
    for t in ["Potions", "Dragons", "Elves", "Alchemy", "Wizards"]:
        lib.add(t)
    return lib


def test_sorted():
    lib = _library()
    assert lib.titles == ["Alchemy", "Dragons", "Elves", "Potions", "Wizards"], f"titles must be kept sorted, got {lib.titles}"


def test_no_duplicates():
    lib = _library()
    lib.add("Elves")
    lib.add("Elves")
    assert lib.titles.count("Elves") == 1, "a title must only be stored once"
    assert len(lib.titles) == 5, "adding a duplicate must not change the library"


def test_find():
    lib = _library()
    assert lib.find("Alchemy") == 0, "Alchemy is first"
    assert lib.find("Potions") == 3, "Potions is at index 3"
    assert lib.find("Wizards") == 4, "Wizards is last"


def test_find_missing():
    lib = _library()
    assert lib.find("Cooking") == -1, "Cooking is not in the library"
    assert Library().find("X") == -1, "an empty library finds nothing"


def test_find_uses_few_reads():
    class Spy(list):
        reads = 0

        def __getitem__(self, i):
            Spy.reads += 1
            return list.__getitem__(self, i)

    lib = Library()
    for i in range(1000):
        lib.add("book%04d" % i)
    lib.titles = Spy(lib.titles)
    assert lib.find("book0731") == 731, "book0731 should be at index 731"
    assert Spy.reads <= 25, f"find should use binary search (about 10 reads), yours used {Spy.reads}"


def test_count_steps():
    lib = _library()
    assert lib.count_steps("Alchemy") == 1, "Alchemy is found after 1 comparison"
    assert lib.count_steps("Potions") == 4, "Potions is found after 4 comparisons"
    assert lib.count_steps("Cooking") == 5, "a missing title means checking all 5"
```

## Hints
- `add`: check `if title not in self.titles`, append, then `self.titles.sort()`.
- `find` is the binary search from the previous lesson, but working on `self.titles`.
- `count_steps` can call `self.find(title)`: index + 1 if found, otherwise `len(self.titles)`.
