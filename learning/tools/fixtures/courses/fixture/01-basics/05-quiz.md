---
title: Quiz Time
type: quiz
runtime: any
xp: 10
---
Two questions.

```quiz
? What does print() return?
- "hello"
* None
- 0
> print() writes to the screen and returns `None`.
```

```quiz
? Which of these is a **list**?
- (1, 2)
* [1, 2]
- {1, 2}
- {"a": 1}
> Lists use square brackets.
> Tuples use parentheses.
```

```quiz
? What does this program print?
~~~python
def shout(word):

    if word:
        return word.upper() + "!"
    return "..."

print(shout(""))
~~~
- `!`
* `...`
- An error
~~~python
print("never")
~~~
> The empty string is falsy, so the function returns `"..."`.
```
