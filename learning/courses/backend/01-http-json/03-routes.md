---
title: Routing Requests
type: code
runtime: any
check: tests
xp: 15
---
A web server must decide which function answers which request. That decision is called **routing**. At its heart, routing is just a lookup, and Python has a perfect tool for lookups: the dict.

```python
def home():
    return 200, {"message": "Welcome"}

def about():
    return 200, {"message": "About us"}

ROUTES = {
    ("GET", "/"): home,
    ("GET", "/about"): about,
}

handler = ROUTES.get(("GET", "/about"))
status, body = handler()
```

The key is a tuple `(method, path)` and the value is the **function itself** (no brackets, because we do not call it yet). If `.get()` finds nothing, you get `None`, and the right answer is a `404`.

Real frameworks like FastAPI do exactly this behind a nicer syntax, so you are learning how they work.

## Task

The handler functions are written for you. Build the lookup:

1. Fill the `ROUTES` dict with these routes: `("GET", "/menu")` -> `list_menu`, `("GET", "/specials")` -> `specials`, `("POST", "/order")` -> `place_order`.
2. Write `handle(method, path)`. It looks up the handler, calls it and returns its `(status, body)`. If there is no route, return `(404, {"error": "Not Found"})`.

```python starter
def list_menu():
    return 200, {"menu": ["ale", "stew", "bread"]}


def specials():
    return 200, {"special": "dragon pepper soup"}


def place_order():
    return 201, {"status": "order received"}


ROUTES = {}


def handle(method, path):
    pass
```

```python solution
def list_menu():
    return 200, {"menu": ["ale", "stew", "bread"]}


def specials():
    return 200, {"special": "dragon pepper soup"}


def place_order():
    return 201, {"status": "order received"}


ROUTES = {
    ("GET", "/menu"): list_menu,
    ("GET", "/specials"): specials,
    ("POST", "/order"): place_order,
}


def handle(method, path):
    handler = ROUTES.get((method, path))
    if handler is None:
        return 404, {"error": "Not Found"}
    return handler()
```

```python tests
def test_menu():
    assert handle("GET", "/menu") == (200, {"menu": ["ale", "stew", "bread"]}), 'GET /menu should return the menu'


def test_specials():
    assert handle("GET", "/specials") == (200, {"special": "dragon pepper soup"}), "GET /specials should return the special"


def test_post():
    assert handle("POST", "/order") == (201, {"status": "order received"}), "POST /order should return 201"


def test_wrong_method():
    assert handle("POST", "/menu") == (404, {"error": "Not Found"}), "POST /menu is not a route, expected 404"


def test_unknown_path():
    assert handle("GET", "/dragon") == (404, {"error": "Not Found"}), "unknown paths should give 404"


def test_routes_values_are_functions():
    assert len(ROUTES) == 3 and all(callable(f) for f in ROUTES.values()), "ROUTES should hold 3 functions (not called results)"
```

## Hints
- Write the function names without brackets: `("GET", "/menu"): list_menu`.
- Inside `handle`, `ROUTES.get((method, path))` returns the function or `None`.
- Check `if handler is None:` first, then `return handler()`.
