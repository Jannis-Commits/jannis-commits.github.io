---
title: Speaking JSON
type: code
runtime: any
check: tests
xp: 15
---
Python's `json` module converts between Python data and JSON text:

```python
import json

hero = {"name": "Mira", "level": 3, "pets": ["owl"], "alive": True}

text = json.dumps(hero)      # Python -> JSON string ("dump to string")
print(text)                  # {"name": "Mira", "level": 3, "pets": ["owl"], "alive": true}

back = json.loads(text)      # JSON string -> Python ("load from string")
print(back["level"])         # 3
```

Notes:

- `dumps` and `loads` end with **s** for *string*.
- JSON `true`/`false`/`null` become Python `True`/`False`/`None`.
- `json.dumps(data, sort_keys=True)` writes the keys in alphabetical order, which makes the output predictable.

## Task

The tavern's order slips arrive as JSON text. Write two functions:

- `to_json(data)` returns `data` as a JSON string with **sorted keys**.
- `order_total(text)` takes a JSON string like `'{"items": [{"name": "ale", "price": 3}, {"name": "stew", "price": 5}]}'` and returns the sum of all item prices.

```python starter
import json


def to_json(data):
    pass


def order_total(text):
    pass
```

```python solution
import json


def to_json(data):
    return json.dumps(data, sort_keys=True)


def order_total(text):
    order = json.loads(text)
    total = 0
    for item in order["items"]:
        total += item["price"]
    return total
```

```python tests
import json as _json


def test_to_json_is_string():
    out = to_json({"b": 1, "a": 2})
    assert isinstance(out, str), "to_json should return a string"


def test_to_json_sorted():
    assert to_json({"b": 1, "a": 2}) == '{"a": 2, "b": 1}', 'to_json({"b": 1, "a": 2}) should give \'{"a": 2, "b": 1}\''


def test_to_json_roundtrip():
    data = {"ok": True, "list": [1, 2, None]}
    assert _json.loads(to_json(data)) == data, "to_json output must load back to the same data"


def test_order_total():
    text = '{"items": [{"name": "ale", "price": 3}, {"name": "stew", "price": 5}]}'
    assert order_total(text) == 8, "order_total of ale (3) + stew (5) should be 8"


def test_order_total_empty():
    assert order_total('{"items": []}') == 0, "an empty order totals 0"
```

## Hints
- `json.dumps(data, sort_keys=True)` does the whole first function.
- For the second, first turn the text into a dict with `json.loads(text)`, then loop over `order["items"]`.
- Each item is a dict, so its price is `item["price"]`.
