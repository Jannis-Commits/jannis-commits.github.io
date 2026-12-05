---
title: "Deposits and Withdrawals"
type: code
runtime: any
check: tests
xp: 20
---

An account that never changes is not much of a bank. Let's move some gold.

Every deposit and withdrawal does **two** things: it changes the balance, and it leaves a **record** in the account's transaction list. Each record is a small dict:

```python
{"kind": "withdrawal", "amount": 30.5, "category": "food", "date": "2025-01-05"}
```

The `category` is what the budget report will group by later, and `date` is a text like `"2025-01-05"` (year-month-day). Writing dates this way has a nice property: the first 7 characters are the month, and alphabetical order is date order.

Keep the amount **positive** in both cases. The `"kind"` tells you whether the money came in or went out.

Parameters with defaults make calls short: `deposit(acc, 50)` uses the category `"income"`, `deposit(acc, 50, "salary")` overrides it.

To print a nice **statement** use a format spec with padding: `f"{kind:<10}"` pads the text to 10 characters, left-aligned, and `f"{amount:>9.2f}"` right-aligns a number in 9 characters with two decimals. That is how columns line up.

## Task

Keep your four functions from last time and add four more:

1. `deposit(account, amount, category="income", date="2025-01-01")` adds to the balance, appends a transaction dict (`"kind": "deposit"`) and returns the **new balance**.
2. `withdraw(account, amount, category="misc", date="2025-01-01")` subtracts from the balance, appends a transaction (`"kind": "withdrawal"`) and returns the new balance.
3. `format_transaction(tx)` returns one line holding the date, the kind (left-aligned in 10 characters), the amount with two decimals (right-aligned in 9 characters) and the category, separated by spaces.
4. `statement(account)` returns a **list** with one formatted line per transaction, oldest first.

Both functions record the amount as a positive number.

```python starter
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


def deposit(account, amount, category="income", date="2025-01-01"):
    # TODO 1: add the amount to the balance, record a transaction dict and return the new balance
    #         the transaction: {"kind": "deposit", "amount": ..., "category": ..., "date": ...}
    pass


def withdraw(account, amount, category="misc", date="2025-01-01"):
    # TODO 2: the same, but subtract the amount and use "kind": "withdrawal"
    pass


def format_transaction(tx):
    # TODO 3: return one line: date, kind (padded to 10 characters), amount (2 decimals) and category
    pass


def statement(account):
    # TODO 4: return a list with format_transaction(tx) for every transaction, oldest first
    pass


if __name__ == "__main__":
    mira = create_account("Mira", 100)
    deposit(mira, 50, "salary", "2025-01-02")
    withdraw(mira, 30.5, "food", "2025-01-05")
    withdraw(mira, 12, "fun", "2025-01-09")
    for line in statement(mira):
        print(line)
    print(describe_account(mira))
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


def deposit(account, amount, category="income", date="2025-01-01"):
    account["balance"] += amount
    account["transactions"].append(
        {"kind": "deposit", "amount": amount, "category": category, "date": date}
    )
    return account["balance"]


def withdraw(account, amount, category="misc", date="2025-01-01"):
    account["balance"] -= amount
    account["transactions"].append(
        {"kind": "withdrawal", "amount": amount, "category": category, "date": date}
    )
    return account["balance"]


def format_transaction(tx):
    return f"{tx['date']}  {tx['kind']:<10} {tx['amount']:>9.2f}  {tx['category']}"


def statement(account):
    lines = []
    for tx in account["transactions"]:
        lines.append(format_transaction(tx))
    return lines


if __name__ == "__main__":
    mira = create_account("Mira", 100)
    deposit(mira, 50, "salary", "2025-01-02")
    withdraw(mira, 30.5, "food", "2025-01-05")
    withdraw(mira, 12, "fun", "2025-01-09")
    for line in statement(mira):
        print(line)
    print(describe_account(mira))
```

```python tests
def fresh():
    return {"owner": "Test", "balance": 100, "transactions": []}


def test_deposit_changes_balance():
    acc = fresh()
    result = deposit(acc, 50)
    assert acc["balance"] == 150, f"100 + 50 should leave 150, the balance is {acc['balance']!r}"
    assert result == 150, "deposit should return the new balance"


def test_withdraw_changes_balance():
    acc = fresh()
    result = withdraw(acc, 30.5)
    assert acc["balance"] == 69.5, f"100 - 30.5 should leave 69.5, the balance is {acc['balance']!r}"
    assert result == 69.5, "withdraw should return the new balance"


def test_deposit_is_recorded():
    acc = fresh()
    deposit(acc, 50, "salary", "2025-01-02")
    assert acc["transactions"] == [{"kind": "deposit", "amount": 50, "category": "salary", "date": "2025-01-02"}], f"The deposit was not recorded as expected: {acc['transactions']!r}"


def test_withdraw_is_recorded():
    acc = fresh()
    withdraw(acc, 20, "food", "2025-01-03")
    assert acc["transactions"] == [{"kind": "withdrawal", "amount": 20, "category": "food", "date": "2025-01-03"}], f"The withdrawal was not recorded as expected: {acc['transactions']!r}"


def test_default_categories():
    acc = fresh()
    deposit(acc, 5)
    withdraw(acc, 5)
    assert acc["transactions"][0]["category"] == "income", 'deposit() uses the category "income" by default'
    assert acc["transactions"][1]["category"] == "misc", 'withdraw() uses the category "misc" by default'


def test_many_transactions_keep_their_order():
    acc = fresh()
    deposit(acc, 10, "gift", "2025-02-01")
    withdraw(acc, 4, "food", "2025-02-02")
    withdraw(acc, 6, "fun", "2025-02-03")
    kinds = [tx["kind"] for tx in acc["transactions"]]
    assert kinds == ["deposit", "withdrawal", "withdrawal"], f"Transactions should be appended in order, got {kinds!r}"
    assert acc["balance"] == 100, "100 + 10 - 4 - 6 is 100"


def test_format_transaction():
    tx = {"kind": "withdrawal", "amount": 30.5, "category": "food", "date": "2025-01-05"}
    line = format_transaction(tx)
    assert isinstance(line, str), "format_transaction should return a string"
    assert line.split() == ["2025-01-05", "withdrawal", "30.50", "food"], f"The line should hold date, kind, amount with 2 decimals and category, got {line!r}"


def test_format_transaction_padding():
    dep = {"kind": "deposit", "amount": 5, "category": "gift", "date": "2025-01-01"}
    wd = {"kind": "withdrawal", "amount": 5, "category": "gift", "date": "2025-01-01"}
    assert format_transaction(dep).index("5.00") == format_transaction(wd).index("5.00"), "Pad the kind to 10 characters (f\"{kind:<10}\") so the amounts line up"


def test_statement():
    acc = fresh()
    deposit(acc, 50, "salary", "2025-01-02")
    withdraw(acc, 12, "fun", "2025-01-09")
    lines = statement(acc)
    assert len(lines) == 2, f"Expected one line per transaction, got {len(lines)}"
    assert lines[0].split()[1] == "deposit" and lines[1].split()[1] == "withdrawal", "The statement lists the oldest transaction first"
    assert statement(fresh()) == [], "An account without transactions has an empty statement"
```

## Hints
- Update the balance with `account["balance"] += amount`, then `account["transactions"].append({...})` with the four keys.
- `withdraw` is almost a copy of `deposit`. Only the sign and the `"kind"` change.
- Build the line with `f"{tx['date']}  {tx['kind']:<10} {tx['amount']:>9.2f}  {tx['category']}"`. For `statement`, loop and append each formatted line to a list.
