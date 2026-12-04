---
title: Scope
type: output
runtime: any
xp: 10
---
Variables created **inside** a function live only inside that function. They are born when the function is called and vanish when it ends. This is called **scope**.

- A variable made inside a function is **local**. The outside world cannot see it.
- A variable made outside any function is **global**. A function can **read** it.
- If a function assigns to a name, Python creates a **new local variable**, even when a global with the same name exists. The global stays untouched.

This is a feature, not a bug: you can use short names like `total` inside every function without them stepping on each other's toes.

```python
def peek():
    print("peek sees", gold)
```

Here `peek` only reads `gold`, so Python finds the global one.

Now predict what this program prints. Follow the order in which the lines **run**, not the order in which they are written.

```python show
gold = 10

def spend():
    gold = 3
    print("inside", gold)

def peek():
    print("peek", gold)

spend()
peek()
print("outside", gold)
```

Type the output exactly. Think about which `gold` each line is talking about.

```text expected
inside 3
peek 10
outside 10
```
