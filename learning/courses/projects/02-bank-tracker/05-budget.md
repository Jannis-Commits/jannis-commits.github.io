---
title: "The Monthly Budget"
type: code
runtime: any
check: tests
xp: 20
---

Now the part that makes a tracker useful: **where does the money go?** A budget report adds up the spending per **category** for one month and compares it with a limit.

This is the classic **group by** pattern, and a dict is perfect for it:

```python
totals = {}
for tx in transactions:
    category = tx["category"]
    totals[category] = totals.get(category, 0) + tx["amount"]
```

`totals.get(category, 0)` returns the running total, or `0` the first time a category shows up.

Two more tools:

- **Pick the month:** dates look like `"2025-01-05"`, so `date.startswith("2025-01")` is true for every day of January 2025.
- **Combine key sets:** `set(totals) | set(budgets)` is every category that appears in either dict, each once. `sorted(...)` puts them in order.

A line of the report looks like this:

```text
food         180.00 /    200.00  ok
fun           75.50 /     50.00  OVER
misc           3.00 /         -  no-budget
```

## Task

Keep all your earlier functions and add two:

1. `spending_by_category(account, month)` returns a dict `{category: total}` for the **withdrawals** whose date starts with `month` (for example `"2025-01"`). Deposits and other months are ignored.
2. `budget_report(totals, budgets)` takes that dict and a dict of limits like `{"food": 200, "fun": 50}`. It returns a **list of lines**, one for every category that is in either dict, sorted alphabetically. Each line holds, separated by spaces:
   - the category,
   - the amount spent with two decimals (`0.00` if nothing was spent),
   - a `/`,
   - the limit with two decimals (or `-` if there is no budget for it),
   - the status: `ok` when spent is **not more than** the limit, `OVER` when it is more, `no-budget` when the category has no limit.

   Use format widths to line the columns up, for example `f"{category:<10}{spent:>9.2f} / {limit_text:>9}  {status}"`.

```python starter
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


def spending_by_category(account, month):
    # TODO 1: return a dict {category: total spent} for the WITHDRAWALS whose date starts with month ("2025-01")
    pass


def budget_report(totals, budgets):
    # TODO 2: return a list of report lines, one per category (see the Task for the format)
    pass


if __name__ == "__main__":
    mira = create_account("Mira", 500)
    withdraw(mira, 120, "food", "2025-01-05")
    withdraw(mira, 75, "fun", "2025-01-12")
    withdraw(mira, 60, "food", "2025-01-20")
    withdraw(mira, 40, "food", "2025-02-02")
    deposit(mira, 300, "salary", "2025-01-01")
    totals = spending_by_category(mira, "2025-01")
    print(totals)
    for line in budget_report(totals, {"food": 200, "fun": 50, "rent": 800}):
        print(line)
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


if __name__ == "__main__":
    mira = create_account("Mira", 500)
    withdraw(mira, 120, "food", "2025-01-05")
    withdraw(mira, 75, "fun", "2025-01-12")
    withdraw(mira, 60, "food", "2025-01-20")
    withdraw(mira, 40, "food", "2025-02-02")
    deposit(mira, 300, "salary", "2025-01-01")
    totals = spending_by_category(mira, "2025-01")
    print(totals)
    for line in budget_report(totals, {"food": 200, "fun": 50, "rent": 800}):
        print(line)
```

```python tests
def sample_account():
    acc = {"owner": "Test", "balance": 1000, "transactions": []}
    withdraw(acc, 120, "food", "2025-01-05")
    withdraw(acc, 75.5, "fun", "2025-01-12")
    withdraw(acc, 60, "food", "2025-01-20")
    withdraw(acc, 40, "food", "2025-02-02")
    deposit(acc, 300, "salary", "2025-01-01")
    return acc


def test_totals_per_category():
    totals = spending_by_category(sample_account(), "2025-01")
    assert totals == {"food": 180, "fun": 75.5}, f"January: food 120 + 60 = 180 and fun 75.5, got {totals!r}"


def test_other_months_are_left_out():
    totals = spending_by_category(sample_account(), "2025-02")
    assert totals == {"food": 40}, f"February only has one withdrawal (food, 40), got {totals!r}"


def test_deposits_are_not_spending():
    totals = spending_by_category(sample_account(), "2025-01")
    assert "salary" not in totals, "Only withdrawals count as spending, deposits do not"


def test_empty_month():
    assert spending_by_category(sample_account(), "2024-12") == {}, "A month without withdrawals gives an empty dict"
    assert spending_by_category({"owner": "X", "balance": 0, "transactions": []}, "2025-01") == {}, "An account without transactions gives an empty dict"


def test_report_line_for_a_category_within_budget():
    lines = budget_report({"food": 180}, {"food": 200})
    assert len(lines) == 1, f"One category means one line, got {len(lines)}"
    assert lines[0].split() == ["food", "180.00", "/", "200.00", "ok"], f"Expected: category, spent, '/', limit and 'ok', got {lines[0]!r}"


def test_report_marks_overspending():
    lines = budget_report({"fun": 75.5}, {"fun": 50})
    assert lines[0].split() == ["fun", "75.50", "/", "50.00", "OVER"], f"Spending more than the limit is marked OVER, got {lines[0]!r}"


def test_spending_exactly_the_limit_is_ok():
    lines = budget_report({"food": 200}, {"food": 200})
    assert lines[0].split()[-1] == "ok", "Spending exactly the limit is still ok"


def test_category_without_spending():
    lines = budget_report({}, {"rent": 800})
    assert lines[0].split() == ["rent", "0.00", "/", "800.00", "ok"], f"A budgeted category with no spending shows 0.00 spent, got {lines[0]!r}"


def test_category_without_budget():
    lines = budget_report({"misc": 12}, {})
    assert lines[0].split() == ["misc", "12.00", "/", "-", "no-budget"], f"A category without a budget shows '-' as the limit and 'no-budget', got {lines[0]!r}"


def test_report_is_sorted_and_complete():
    lines = budget_report({"fun": 75.5, "food": 180, "misc": 3}, {"rent": 800, "food": 200, "fun": 50})
    names = [line.split()[0] for line in lines]
    assert names == ["food", "fun", "misc", "rent"], f"One line per category, in alphabetical order, got {names!r}"


def test_report_from_an_account():
    acc = sample_account()
    lines = budget_report(spending_by_category(acc, "2025-01"), {"food": 200, "fun": 50})
    assert [line.split()[-1] for line in lines] == ["ok", "OVER"], "food is ok and fun is OVER for this account"
```

## Hints
- In `spending_by_category`, loop over `account["transactions"]`, skip anything that is not a withdrawal or does not start with the month, and use `totals.get(category, 0) + tx["amount"]`.
- `sorted(set(totals) | set(budgets))` gives every category once, in order. Use `totals.get(category, 0)` for the spent amount.
- Test `if category in budgets:` for the limit and the status. Spending exactly the limit is `ok`, so compare with `spent > limit`.
