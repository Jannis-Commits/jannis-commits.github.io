---
title: "Opening Accounts"
type: code
runtime: any
check: tests
xp: 15
---

A bank is, at heart, a **ledger**: a record of who owns what. In Python that is data we know well.

Each **account** is a dict:

```python
account = {"owner": "Mira", "balance": 120.5, "transactions": []}
```

The `transactions` list stays empty until the next milestone, where deposits and withdrawals fill it.

The **bank** is a dict of accounts, with the owner's name as the key:

```python
bank = {"Mira": {...}, "Tom": {...}}
```

Then `bank["Mira"]["balance"]` is Mira's balance, and `bank.values()` loops over every account.

A default argument such as `balance=0` lets callers skip the opening balance. Careful though: **never** use a mutable default like `transactions=[]`. Python builds that list once and every account would share it. Build the empty list inside the function instead.

To show money we use a format spec: `f"{balance:.2f}"` always prints two decimals (`10` becomes `10.00`).

## Task

Write four functions:

1. `create_account(owner, balance=0)` returns a new account dict with the keys `"owner"`, `"balance"` and `"transactions"` (an empty list, a new one every time).
2. `open_account(bank, owner, balance=0)` creates an account, stores it in `bank` under the owner's name, and returns it.
3. `describe_account(account)` returns text such as `Mira: 120.50 gold`.
4. `total_gold(bank)` returns the sum of all balances in the bank (`0` when the bank is empty).

```python starter
# Bank & Budget Tracker

def create_account(owner, balance=0):
    # TODO 1: return a dict with the keys "owner", "balance" and "transactions" (an empty list)
    pass


def open_account(bank, owner, balance=0):
    # TODO 2: create an account, store it in the bank dict under the owner's name, and return it
    pass


def describe_account(account):
    # TODO 3: return text like "Mira: 120.50 gold" (the balance with two decimals)
    pass


def total_gold(bank):
    # TODO 4: return the sum of all balances in the bank (0 for an empty bank)
    pass


if __name__ == "__main__":
    bank = {}
    open_account(bank, "Mira", 120.5)
    open_account(bank, "Tom")
    for account in bank.values():
        print(describe_account(account))
    print("Total:", total_gold(bank))
```

```python solution
# Bank & Budget Tracker

def create_account(owner, balance=0):
    return {"owner": owner, "balance": balance, "transactions": []}


def open_account(bank, owner, balance=0):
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


if __name__ == "__main__":
    bank = {}
    open_account(bank, "Mira", 120.5)
    open_account(bank, "Tom")
    for account in bank.values():
        print(describe_account(account))
    print("Total:", total_gold(bank))
```

```python tests
def test_create_account_shape():
    acc = create_account("Mira", 50)
    assert acc == {"owner": "Mira", "balance": 50, "transactions": []}, f"Expected the keys owner, balance and transactions, got {acc!r}"


def test_balance_defaults_to_zero():
    acc = create_account("Tom")
    assert acc["balance"] == 0, f"An account opened without a balance starts at 0, got {acc['balance']!r}"


def test_accounts_do_not_share_transactions():
    a = create_account("A")
    b = create_account("B")
    a["transactions"].append("x")
    assert b["transactions"] == [], "Every account needs its own transactions list"


def test_open_account_stores_it():
    bank = {}
    acc = open_account(bank, "Mira", 120)
    assert "Mira" in bank, "open_account should store the account in the bank dict under the owner's name"
    assert bank["Mira"] is acc, "open_account should return the same account dict it stored"
    assert acc["balance"] == 120 and acc["owner"] == "Mira", f"Unexpected account {acc!r}"


def test_several_accounts():
    bank = {}
    open_account(bank, "Mira", 10)
    open_account(bank, "Tom")
    assert sorted(bank) == ["Mira", "Tom"], f"Expected two accounts, got {sorted(bank)!r}"
    assert bank["Tom"]["balance"] == 0, "Tom opened without a balance"


def test_describe_account():
    text = describe_account({"owner": "Mira", "balance": 120.5, "transactions": []})
    assert text == "Mira: 120.50 gold", f"Expected 'Mira: 120.50 gold', got {text!r}"
    assert describe_account(create_account("Tom")) == "Tom: 0.00 gold", "A balance of 0 should show as 0.00"


def test_describe_rounds_to_two_decimals():
    text = describe_account({"owner": "Ann", "balance": 10, "transactions": []})
    assert text == "Ann: 10.00 gold", f"Whole numbers should still show two decimals, got {text!r}"


def test_total_gold():
    bank = {}
    assert total_gold(bank) == 0, "An empty bank holds 0 gold"
    open_account(bank, "Mira", 100)
    open_account(bank, "Tom", 25.5)
    open_account(bank, "Ann")
    assert total_gold(bank) == 125.5, f"100 + 25.5 + 0 should be 125.5, got {total_gold(bank)!r}"
```

## Hints
- A dict literal does it: `{"owner": owner, "balance": balance, "transactions": []}`.
- `bank[owner] = account` stores an account. Do not forget to `return account` afterwards.
- For the total, start with `total = 0` and add `account["balance"]` for every account in `bank.values()`.
