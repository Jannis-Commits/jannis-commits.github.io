---
title: Quiz with code
type: quiz
---
Body text.

```quiz
? What does this print?
~~~python
def f(x):

    if x:
        return "yes"
    return "no"

print(f(0))
~~~
- `yes`
* `no`
- Nothing, it raises an error
> `0` is falsy, so `f(0)` returns `"no"`.

? Which of these is correct?
- This one
~~~python
for i in range(3):
    print(i)   
~~~
more text after the fence
* That one:
  ~~~
  - looks like an option
  ? looks like a question
  > looks like an explanation

     deep indent
  ~~~
-
~~~python
x = 1
~~~
> The explanation can follow.

? A question with a longer fence
and a continuation line
~~~~
~~~ inner tildes are content
~~~~
after
- a
* b

? Fence in explanation stays text
- a
* b
> explanation
~~~python
still explanation text
~~~

? Unclosed fence
~~~python
x = 1
- a
* b
```
