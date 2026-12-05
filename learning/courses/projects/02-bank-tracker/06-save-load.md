---
title: "Saving the Ledger"
type: code
runtime: any
check: tests
xp: 25
---

Close the program and every account vanishes. To make the ledger **last**, we save it to a file.

The standard library has a `json` module that turns Python data (dicts, lists, strings, numbers) into text and back. Our whole bank is made of exactly those types, so it fits perfectly:

```python
import json

with open("ledger.json", "w") as f:
    json.dump(bank, f, indent=2)      # data -> file

with open("ledger.json") as f:
    bank = json.load(f)               # file -> data
```

`indent=2` only makes the file pretty to read. Open it and you will see something like `{"Mira": {"owner": "Mira", "balance": 129.75, ...}}`.

Two details to keep in mind:

- **No file yet?** The very first run has nothing to load. `open()` raises `FileNotFoundError`, and `try` / `except` turns that into "start with an empty bank".
- **A damaged file?** `json.load` raises `json.JSONDecodeError`, which is a kind of `ValueError`. We let it through on purpose: silently loading nothing would hide the problem and the next save would overwrite the user's data.

The tests write and read their own temporary files, so your `ledger.json` is safe.

## Task

Keep everything from before. At the top of the file add `import json`, then write:

1. `save_bank(bank, filename)` writes the whole bank dict to the file as JSON, using a `with` block.
2. `load_bank(filename)` reads the file and returns the bank dict. If the file **does not exist**, return an empty dict `{}`. If the file exists but is not valid JSON, let the `ValueError` happen.

The demo at the bottom saves a small bank, loads it again and prints `True` when both match.

```python starter
# Bank & Budget Tracker

# TODO 1: import the json module here (at the top of the file)


def create_account(owner, balance=0):
    return {"owner": owner, "balance": balance, "transactions": []}


def open_account(bank, owner, balance=0):
    if owner.strip() == "":
        raise ValueError("An account needs an owner name")
    if owner in bank:
        raise ValueError(f"{owner} already has an account")
    if balance < 0:
        raise ValueError("The opening balance cannot be negative")
    account = create_account(owner, balance)
    bank[owner] = account
    return account


def describe_account(account):
    return f"{account['owner']}: {account['balance']:.2f} gold"


def total_gold(bank):
    total = 0
    for account in bank.values():
        total += account["balance"]
    return total


def check_amount(amount):
    if not isinstance(amount, (int, float)) or amount <= 0:
        raise ValueError(f"Amount must be a positive number, got {amount!r}")


def deposit(account, amount, category="income", date="2025-01-01"):
    check_amount(amount)
    account["balance"] += amount
    account["transactions"].append(
        {"kind": "deposit", "amount": amount, "category": category, "date": date}
    )
    return account["balance"]


def withdraw(account, amount, category="misc", date="2025-01-01"):
    check_amount(amount)
    if amount > account["balance"]:
        raise ValueError(f"Insufficient funds: balance is {account['balance']:.2f}, tried to withdraw {amount:.2f}")
    account["balance"] -= amount
    account["transactions"].append(
        {"kind": "withdrawal", "amount": amount, "category": category, "date": date}
    )
    return account["balance"]


def safe_withdraw(account, amount, category="misc", date="2025-01-01"):
    try:
        balance = withdraw(account, amount, category, date)
    except ValueError as error:
        return (False, str(error))
    return (True, f"Withdrew {amount:.2f} gold. Balance: {balance:.2f}")


def format_transaction(tx):
    return f"{tx['date']}  {tx['kind']:<10} {tx['amount']:>9.2f}  {tx['category']}"


def statement(account):
    lines = []
    for tx in account["transactions"]:
        lines.append(format_transaction(tx))
    return lines


def spending_by_category(account, month):
    totals = {}
    for tx in account["transactions"]:
        if tx["kind"] == "withdrawal" and tx["date"].startswith(month):
            category = tx["category"]
            totals[category] = totals.get(category, 0) + tx["amount"]
    return totals


def budget_report(totals, budgets):
    lines = []
    for category in sorted(set(totals) | set(budgets)):
        spent = totals.get(category, 0)
        if category in budgets:
            limit = budgets[category]
            limit_text = f"{limit:.2f}"
            status = "OVER" if spent > limit else "ok"
        else:
            limit_text = "-"
            status = "no-budget"
        lines.append(f"{category:<10}{spent:>9.2f} / {limit_text:>9}  {status}")
    return lines


def save_bank(bank, filename):
    # TODO 2: write the bank dict to the file as JSON (inside a with block)
    pass


def load_bank(filename):
    # TODO 3: read the JSON file back and return the bank dict
    #         a missing file means "no bank yet": return an empty dict
    pass


if __name__ == "__main__":
    bank = {}
    mira = open_account(bank, "Mira", 100)
    deposit(mira, 50, "salary", "2025-01-02")
    withdraw(mira, 20, "food", "2025-01-03")
    save_bank(bank, "ledger.json")
    again = load_bank("ledger.json")
    print(again == bank)
    print(describe_account(again["Mira"]))
    with open("ledger.json") as f:
        print(f.read())
```

```python solution
# Bank & Budget Tracker

import json


def create_account(owner, balance=0):
    return {"owner": owner, "balance": balance, "transactions": []}


def open_account(bank, owner, balance=0):
    if owner.strip() == "":
        raise ValueError("An account needs an owner name")
    if owner in bank:
        raise ValueError(f"{owner} already has an account")
    if balance < 0:
        raise ValueError("The opening balance cannot be negative")
    account = create_account(owner, balance)
    bank[owner] = account
    return account


def describe_account(account):
    return f"{account['owner']}: {account['balance']:.2f} gold"


def total_gold(bank):
    total = 0
    for account in bank.values():
        total += account["balance"]
    return total


def check_amount(amount):
    if not isinstance(amount, (int, float)) or amount <= 0:
        raise ValueError(f"Amount must be a positive number, got {amount!r}")


def deposit(account, amount, category="income", date="2025-01-01"):
    check_amount(amount)
    account["balance"] += amount
    account["transactions"].append(
        {"kind": "deposit", "amount": amount, "category": category, "date": date}
    )
    return account["balance"]


def withdraw(account, amount, category="misc", date="2025-01-01"):
    check_amount(amount)
    if amount > account["balance"]:
        raise ValueError(f"Insufficient funds: balance is {account['balance']:.2f}, tried to withdraw {amount:.2f}")
    account["balance"] -= amount
    account["transactions"].append(
        {"kind": "withdrawal", "amount": amount, "category": category, "date": date}
    )
    return account["balance"]


def safe_withdraw(account, amount, category="misc", date="2025-01-01"):
    try:
        balance = withdraw(account, amount, category, date)
    except ValueError as error:
        return (False, str(error))
    return (True, f"Withdrew {amount:.2f} gold. Balance: {balance:.2f}")


def format_transaction(tx):
    return f"{tx['date']}  {tx['kind']:<10} {tx['amount']:>9.2f}  {tx['category']}"


def statement(account):
    lines = []
    for tx in account["transactions"]:
        lines.append(format_transaction(tx))
    return lines


def spending_by_category(account, month):
    totals = {}
    for tx in account["transactions"]:
        if tx["kind"] == "withdrawal" and tx["date"].startswith(month):
            category = tx["category"]
            totals[category] = totals.get(category, 0) + tx["amount"]
    return totals


def budget_report(totals, budgets):
    lines = []
    for category in sorted(set(totals) | set(budgets)):
        spent = totals.get(category, 0)
        if category in budgets:
            limit = budgets[category]
            limit_text = f"{limit:.2f}"
            status = "OVER" if spent > limit else "ok"
        else:
            limit_text = "-"
            status = "no-budget"
        lines.append(f"{category:<10}{spent:>9.2f} / {limit_text:>9}  {status}")
    return lines


def save_bank(bank, filename):
    with open(filename, "w") as f:
        json.dump(bank, f, indent=2)


def load_bank(filename):
    try:
        with open(filename) as f:
            return json.load(f)
    except FileNotFoundError:
        return {}


if __name__ == "__main__":
    bank = {}
    mira = open_account(bank, "Mira", 100)
    deposit(mira, 50, "salary", "2025-01-02")
    withdraw(mira, 20, "food", "2025-01-03")
    save_bank(bank, "ledger.json")
    again = load_bank("ledger.json")
    print(again == bank)
    print(describe_account(again["Mira"]))
    with open("ledger.json") as f:
        print(f.read())
```

```python tests
import json
import os


def sample_bank():
    bank = {}
    mira = open_account(bank, "Mira", 100)
    deposit(mira, 50, "salary", "2025-01-02")
    withdraw(mira, 20.25, "food", "2025-01-03")
    open_account(bank, "Tom", 5)
    return bank


def test_save_creates_a_json_file():
    bank = sample_bank()
    save_bank(bank, "save_test_1.json")
    assert os.path.exists("save_test_1.json"), "save_bank should create the file"
    with open("save_test_1.json") as f:
        data = json.load(f)
    assert data == bank, "The file should contain the bank dict as JSON (json.dump(bank, f))"


def test_round_trip():
    bank = sample_bank()
    save_bank(bank, "save_test_2.json")
    loaded = load_bank("save_test_2.json")
    assert loaded == bank, "Loading the saved file should give back exactly the same bank"
    assert loaded["Mira"]["transactions"][1]["amount"] == 20.25, "Amounts with decimals should survive the round trip"


def test_loaded_bank_keeps_working():
    save_bank(sample_bank(), "save_test_3.json")
    loaded = load_bank("save_test_3.json")
    deposit(loaded["Mira"], 10, "gift", "2025-01-09")
    assert loaded["Mira"]["balance"] == 139.75, f"100 + 50 - 20.25 + 10 = 139.75, got {loaded['Mira']['balance']!r}"
    assert len(loaded["Mira"]["transactions"]) == 3, "The loaded account should accept new transactions"


def test_saving_twice_overwrites():
    save_bank(sample_bank(), "save_test_4.json")
    save_bank({"Zed": create_account("Zed", 1)}, "save_test_4.json")
    assert list(load_bank("save_test_4.json")) == ["Zed"], "Saving again should replace the old file, not add to it"


def test_empty_bank():
    save_bank({}, "save_test_5.json")
    assert load_bank("save_test_5.json") == {}, "An empty bank should survive the round trip"


def test_missing_file_gives_an_empty_bank():
    assert load_bank("there_is_no_such_file.json") == {}, "A missing file should give an empty dict, not crash"


def test_a_broken_file_raises_value_error():
    with open("save_test_6.json", "w") as f:
        f.write("{ this is not json")
    try:
        load_bank("save_test_6.json")
    except ValueError:
        pass
    else:
        raise AssertionError("A file that is not valid JSON should raise a ValueError (json does that for you, so do not catch it)")


def test_the_demo_ran():
    assert "True" in OUTPUT, "Run the program: the demo at the bottom saves and loads a bank and prints True when they match"
```

## Hints
- `import json` goes on its own line at the very top. Then `json.dump(bank, f, indent=2)` writes, and `json.load(f)` reads.
- Open the file for writing with `open(filename, "w")` and for reading with `open(filename)`. Both belong in a `with` block.
- In `load_bank` wrap the `with` block in `try:` and add `except FileNotFoundError:` that returns `{}`. Do not catch `ValueError`.
