---
title: "Quoted: title # not a comment"
type: code   # trailing comment
runtime: 'any'
check: stdout
xp: 12.5
gui: TRUE
boss: false
extra: ~
# a comment line

empty:
---
Intro with a nested fence:

````markdown
```python starter
not a real fence
```
````

~~~python
tilde_fence = True
~~~

## Task
Do it.

## Notes
This heading belongs to the body, and ends the task section.

## Hints
- First hint
  continued line

  second paragraph
- Second hint with code:

  ```python
  - not a bullet
  x = 1
  ```
* Third (star bullet)
+ Fourth (plus bullet)
not a bullet at all but a continuation of the fourth

```python starter
print("one")
```
```python starter
print("duplicate")
```
```python solution
print("sol")
```

```text expected

  indented first line

```
```text stdin
a
b
```
