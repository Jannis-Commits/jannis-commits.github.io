---
title: Your First FastAPI App
type: code
runtime: pc
check: tests
xp: 20
---
**FastAPI** is a framework that turns plain Python functions into web endpoints. You attach a function to a route with a **decorator**:

```python
from fastapi import FastAPI

app = FastAPI()


@app.get("/")
def home():
    return {"message": "Welcome"}


@app.get("/hello/{name}")
def hello(name: str):
    return {"greeting": f"Hello, {name}!"}
```

- `@app.get("/")` means: "answer `GET /` with this function".
- Whatever you `return` (dict, list, ...) is converted to JSON automatically.
- `{name}` in the path is a **path parameter**, and it arrives as the function argument of the same name.

Running it for real is optional: on the PC, save the code as `main.py` and run `uvicorn main:app` in a terminal, then open `http://127.0.0.1:8000/` in a browser. In PyQuest the check uses FastAPI's built-in test client instead, so no server is started.

## Task

Build an `app` with two routes:

- `GET /` returns `{"message": "Welcome to the tavern"}`
- `GET /hello/{name}` returns `{"greeting": "Hello, <name>!"}`

```python starter
from fastapi import FastAPI

app = FastAPI()
```

```python solution
from fastapi import FastAPI

app = FastAPI()


@app.get("/")
def home():
    return {"message": "Welcome to the tavern"}


@app.get("/hello/{name}")
def hello(name: str):
    return {"greeting": f"Hello, {name}!"}
```

```python tests
from fastapi.testclient import TestClient


def test_home():
    client = TestClient(app)
    r = client.get("/")
    assert r.status_code == 200, f"GET / should return 200, got {r.status_code}"
    assert r.json() == {"message": "Welcome to the tavern"}, f"GET / returned {r.json()}"


def test_hello():
    client = TestClient(app)
    r = client.get("/hello/Mira")
    assert r.status_code == 200, f"GET /hello/Mira should return 200, got {r.status_code}"
    assert r.json() == {"greeting": "Hello, Mira!"}, f"GET /hello/Mira returned {r.json()}"


def test_hello_other_name():
    client = TestClient(app)
    assert client.get("/hello/Bram").json() == {"greeting": "Hello, Bram!"}, "the greeting must use the name from the path"
```

## Hints
- Put `@app.get("/")` on the line right above `def home():`.
- Path parameters: the name in `{name}` must match the function parameter `name`.
- Return a dict, and FastAPI makes the JSON for you. Use an f-string for the greeting.
