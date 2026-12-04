---
title: What Is a Server?
type: reading
runtime: any
xp: 5
---
Every adventurer needs a tavern keeper: someone who waits behind the counter and answers when you ask for something. In the world of software, that keeper is a **server**.

A server is a program that waits for **requests** and sends back **responses**. The program that asks (your browser, a phone app, another script) is the **client**.

## The HTTP conversation

Clients and servers talk using **HTTP**, a simple set of rules. A request has:

- a **method** that says what you want to do: `GET` (read something), `POST` (create something), `PUT`/`PATCH` (change something), `DELETE` (remove something);
- a **path** that says what you are talking about, such as `/menu` or `/menu/ale`;
- optionally a **body** with data.

A response has:

- a **status code**: `200` means OK, `201` created, `404` not found, `500` the server broke;
- a **body**, usually data.

```text
GET /menu            ->  200  [{"name": "ale", "price": 3}, ...]
GET /menu/dragon     ->  404  {"error": "Not Found"}
```

## Why JSON?

The body usually travels as **JSON**, a text format that looks almost exactly like Python dicts and lists. Because every language can read it, a Python server can talk to a JavaScript app or a phone.

## What this chapter does

You will:

1. turn Python data into JSON and back (`json` module);
2. build a tiny router that maps `(method, path)` to a function, using a plain dict;
3. meet **FastAPI**, a real web framework, and build the Tavern Menu API.

The first three lessons run right in your browser. The last two use FastAPI and need the **PyQuest PC server** (`runtime: pc`). On the PC you can also start your API for real with `uvicorn main:app` and open it in a browser, but that part is optional, since the checks use a built-in test client instead.

Ready? The tavern doors swing open.
