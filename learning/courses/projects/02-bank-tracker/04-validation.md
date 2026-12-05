---
title: "Guarding the Vault"
type: code
runtime: any
check: tests
xp: 20
---

Real banks do not let you withdraw gold that is not there. Right now our code happily accepts a withdrawal of `-500` (which adds gold!) or an overdraft. Time to **guard the vault**.

The Python way to refuse bad input is to **raise an exception**. For bad *values* the right one is `ValueError`:

```python
if amount <= 0:
    raise ValueError("Amount must be positive")
```

`raise` stops the function on the spot, so **put every check before you change anything**. If the check fails, the balance and the transaction list are untouched.

The caller can handle the problem with `try` / `except`:

```python
try:
    withdraw(acc, 500)
except ValueError as error:
    print("Refused:", error)
```

`error` holds the exception, and `str(error)` is its message.

To test a type, `isinstance(amount, (int, float))` is `True` for numbers only. Since Python evaluates `or` from left to right and stops early, check the type **before** you compare with `0`, otherwise `"ten" <= 0` crashes with a `TypeError`.

## Task

Keep everything from before and guard the vault:

1. `check_amount(amount)` raises a `ValueError` (with a helpful message) unless `amount` is a number greater than 0.
2. `deposit` and `withdraw` call `check_amount` **first**. `withdraw` also raises a `ValueError` when the amount is more than the balance. Emptying the account to exactly 0 is fine.
3. A refused operation changes **nothing**: no new balance, no transaction.
4. `safe_withdraw(account, amount, category="misc", date="2025-01-01")` wraps `withdraw` in `try` / `except ValueError`. It returns `(True, "<message>")` on success and `(False, "<error message>")` on failure, and never raises.
5. `open_account` raises a `ValueError` for an empty (or blank) owner name, for an owner who already has an account, and for a negative opening balance.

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


def check_amount(amount):
    # TODO 1: raise a ValueError unless amount is a number (int or float) greater than 0
    pass


def deposit(account, amount, category="income", date="2025-01-01"):
    # TODO 2: call check_amount(amount) first, so a bad amount changes nothing
    account["balance"] += amount
    account["transactions"].append(
        {"kind": "deposit", "amount": amount, "category": category, "date": date}
    )
    return account["balance"]


def withdraw(account, amount, category="misc", date="2025-01-01"):
    # TODO 3: check the amount, and raise a ValueError when it is more than the balance (no overdraft)
    account["balance"] -= amount
    account["transactions"].append(
        {"kind": "withdrawal", "amount": amount, "category": category, "date": date}
    )
    return account["balance"]


def safe_withdraw(account, amount, category="misc", date="2025-01-01"):
    # TODO 4: call withdraw() inside try / except ValueError
    #         success: return (True, "Withdrew 30.00 gold. Balance: 70.00")
    #         failure: return (False, the error message as text)
    pass


def format_transaction(tx):
    return f"{tx['date']}  {tx['kind']:<10} {tx['amount']:>9.2f}  {tx['category']}"


def statement(account):
    lines = []
    for tx in account["transactions"]:
        lines.append(format_transaction(tx))
    return lines


# TODO 5: open_account should also raise a ValueError for an empty owner name, for an owner that already
#         has an account, and for a negative opening balance (go back up and add the checks)


if __name__ == "__main__":
    mira = create_account("Mira", 100)
    print(safe_withdraw(mira, 30))
    print(safe_withdraw(mira, 500))
    print(safe_withdraw(mira, -5))
    try:
        deposit(mira, 0)
    except ValueError as error:
        print("Refused:", error)
    print(describe_account(mira))
```

```python solution
# Bank & Budget Tracker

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


if __name__ == "__main__":
    mira = create_account("Mira", 100)
    print(safe_withdraw(mira, 30))
    print(safe_withdraw(mira, 500))
    print(safe_withdraw(mira, -5))
    try:
        deposit(mira, 0)
    except ValueError as error:
        print("Refused:", error)
    print(describe_account(mira))
```

```python tests
def fresh(balance=100):
    return {"owner": "Test", "balance": balance, "transactions": []}


def raises_value_error(fn, *args):
    try:
        fn(*args)
    except ValueError:
        return True
    return False


def test_negative_deposit_is_refused():
    acc = fresh()
    assert raises_value_error(deposit, acc, -5), "deposit(acc, -5) should raise a ValueError"
    assert acc["balance"] == 100, "A refused deposit must not change the balance"
    assert acc["transactions"] == [], "A refused deposit must not be recorded"


def test_zero_amounts_are_refused():
    assert raises_value_error(deposit, fresh(), 0), "Depositing 0 makes no sense: raise a ValueError"
    assert raises_value_error(withdraw, fresh(), 0), "Withdrawing 0 makes no sense: raise a ValueError"


def test_negative_withdrawal_is_refused():
    acc = fresh()
    assert raises_value_error(withdraw, acc, -20), "withdraw(acc, -20) should raise a ValueError (a negative withdrawal would add money!)"
    assert acc["balance"] == 100, "The balance must stay 100"


def test_non_numbers_are_refused():
    assert raises_value_error(deposit, fresh(), "ten"), 'deposit(acc, "ten") should raise a ValueError'
    assert raises_value_error(withdraw, fresh(), None), "withdraw(acc, None) should raise a ValueError"


def test_overdraft_is_refused():
    acc = fresh(40)
    assert raises_value_error(withdraw, acc, 40.01), "Withdrawing more than the balance should raise a ValueError"
    assert acc["balance"] == 40, "A refused withdrawal must not change the balance"
    assert acc["transactions"] == [], "A refused withdrawal must not be recorded"


def test_emptying_the_account_is_allowed():
    acc = fresh(40)
    withdraw(acc, 40)
    assert acc["balance"] == 0, "Withdrawing exactly the balance is fine and leaves 0"


def test_valid_operations_still_work():
    acc = fresh()
    deposit(acc, 25)
    withdraw(acc, 10.5)
    assert acc["balance"] == 114.5, f"100 + 25 - 10.5 should be 114.5, got {acc['balance']!r}"
    assert len(acc["transactions"]) == 2, "Both valid operations should be recorded"


def test_error_message_is_helpful():
    try:
        withdraw(fresh(10), 99)
    except ValueError as error:
        assert str(error) != "", "Give the ValueError a message, for example raise ValueError('Insufficient funds')"
    else:
        raise AssertionError("withdraw(acc, 99) with a balance of 10 should raise a ValueError")


def test_safe_withdraw_success():
    acc = fresh()
    ok, message = safe_withdraw(acc, 30, "food", "2025-01-02")
    assert ok is True, "safe_withdraw should return (True, message) when the withdrawal works"
    assert isinstance(message, str) and message != "", "The second value should be a message"
    assert acc["balance"] == 70, "The money should really be withdrawn"
    assert acc["transactions"][0]["category"] == "food", "Pass the category on to withdraw()"


def test_safe_withdraw_failure():
    acc = fresh(20)
    result = safe_withdraw(acc, 50)
    assert result[0] is False, "safe_withdraw should return (False, message) instead of raising an error"
    assert isinstance(result[1], str) and result[1] != "", "The second value should be the error message"
    assert acc["balance"] == 20, "Nothing should change when the withdrawal fails"
    assert safe_withdraw(acc, -1)[0] is False, "A negative amount is a failure too"


def test_open_account_checks():
    bank = {}
    open_account(bank, "Mira", 10)
    assert raises_value_error(open_account, bank, "Mira"), "Opening a second account for Mira should raise a ValueError"
    assert bank["Mira"]["balance"] == 10, "The original account must stay untouched"
    assert raises_value_error(open_account, bank, "Tom", -1), "A negative opening balance should raise a ValueError"
    assert "Tom" not in bank, "A refused account must not be stored"
    assert raises_value_error(open_account, bank, "   "), "An empty owner name should raise a ValueError"
    assert len(bank) == 1, "Only Mira's account should exist"
```

## Hints
- `isinstance(amount, (int, float))` checks the type. Write it before the `amount <= 0` comparison in the same `if ... or ...`.
- Put `check_amount(amount)` as the very first line of `deposit` and `withdraw`. The overdraft check comes right after it, before the balance changes.
- In `safe_withdraw`: `try:` call `withdraw`, `except ValueError as error:` return `(False, str(error))`.
