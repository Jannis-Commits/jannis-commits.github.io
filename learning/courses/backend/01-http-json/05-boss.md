---
title: "Boss: Tavern Menu API"
type: code
runtime: pc
check: tests
xp: 40
boss: true
---
The innkeeper wants a digital menu board. Time to combine routes, path parameters and JSON into a small but real API.

Two more FastAPI tools you need:

```python
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel


class Dish(BaseModel):          # describes the JSON body of a POST request
    name: str
    price: int


@app.post("/dishes", status_code=201)
def add_dish(dish: Dish):       # FastAPI reads the JSON body into a Dish
    return {"name": dish.name}


raise HTTPException(status_code=404, detail="Dish not found")   # sends a 404 response
```

Optional: on the PC you can run it with `uvicorn main:app` and visit `http://127.0.0.1:8000/docs` for an automatic playground. The check below does not start a server.

## Task

Build the app. The menu starts as a dict called `MENU` (provided):

- `GET /menu` returns the whole menu as a **list** of `{"name": ..., "price": ...}` dicts.
- `GET /menu/{name}` returns `{"name": ..., "price": ...}` for that dish, or a **404** if it is not on the menu.
- `POST /menu` accepts a JSON body `{"name": "...", "price": 4}`, adds it to `MENU` and returns it with status **201**.

```python starter
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI()

MENU = {"ale": 3, "stew": 5, "bread": 2}


class Dish(BaseModel):
    name: str
    price: int
```

```python solution
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI()

MENU = {"ale": 3, "stew": 5, "bread": 2}


class Dish(BaseModel):
    name: str
    price: int


@app.get("/menu")
def list_menu():
    return [{"name": name, "price": price} for name, price in MENU.items()]


@app.get("/menu/{name}")
def get_dish(name: str):
    if name not in MENU:
        raise HTTPException(status_code=404, detail="Dish not found")
    return {"name": name, "price": MENU[name]}


@app.post("/menu", status_code=201)
def add_dish(dish: Dish):
    MENU[dish.name] = dish.price
    return {"name": dish.name, "price": dish.price}
```

```python tests
from fastapi.testclient import TestClient


def test_list_menu():
    client = TestClient(app)
    r = client.get("/menu")
    assert r.status_code == 200, f"GET /menu should return 200, got {r.status_code}"
    data = r.json()
    assert isinstance(data, list), "GET /menu should return a list"
    assert {"name": "ale", "price": 3} in data, 'the list should contain {"name": "ale", "price": 3}'


def test_get_dish():
    client = TestClient(app)
    r = client.get("/menu/stew")
    assert r.status_code == 200, f"GET /menu/stew should return 200, got {r.status_code}"
    assert r.json() == {"name": "stew", "price": 5}, f"GET /menu/stew returned {r.json()}"


def test_missing_dish():
    client = TestClient(app)
    r = client.get("/menu/dragon-steak")
    assert r.status_code == 404, f"a dish that is not on the menu should give 404, got {r.status_code}"


def test_add_dish():
    client = TestClient(app)
    r = client.post("/menu", json={"name": "pie", "price": 4})
    assert r.status_code == 201, f"POST /menu should return 201, got {r.status_code}"
    assert r.json() == {"name": "pie", "price": 4}, f"POST /menu returned {r.json()}"
    r2 = client.get("/menu/pie")
    assert r2.status_code == 200 and r2.json()["price"] == 4, "the new dish should be available at GET /menu/pie"
    assert {"name": "pie", "price": 4} in client.get("/menu").json(), "the new dish should show up in GET /menu"
```

## Hints
- `MENU.items()` gives `(name, price)` pairs, ideal for a list comprehension that builds the list of dicts.
- For the 404: `if name not in MENU: raise HTTPException(status_code=404, detail="Dish not found")`.
- The POST function takes a parameter annotated with the model: `def add_dish(dish: Dish)`. Then `dish.name` and `dish.price` hold the data. Don't forget `status_code=201` in the decorator.
