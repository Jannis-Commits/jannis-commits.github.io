---
title: "Finish the Project"
type: code
runtime: any
check: tests
xp: 80
boss: true
---

Boss time. You have accounts, validated transactions, a budget report and save/load. Now join them into a real **program**: a tiny banking console with a command prompt.

You already wrote a loop like this in the text adventure, and the pattern is the same: a `process(bank, line)` function turns one line of text into a **reply**, and `main()` loops over `input()`.

The commands are:

```text
open <owner> [balance]
balance <owner>
deposit <owner> <amount> <category> <date>
withdraw <owner> <amount> <category> <date>
report <owner> <month>
save <file>
load <file>
quit
```

The new skill here is **error handling at the boundary**. Your inner functions raise `ValueError` when something is wrong (and `float("abc")` raises one too). `process` is the one place that catches them and turns them into friendly `Error: ...` replies, so the loop never crashes. A command with missing details makes `parts[2]` raise an `IndexError`, which gets the same treatment.

The starter already handles `open` and `balance`. The stdin box holds a full session, so you can watch the whole tracker work after you finish.

The tests call `process` directly, and also play complete sessions through `main()` with scripted input.

## Task

Finish the tracker. `process(bank, line)` **returns** the reply text, and `main()` prints it.

1. `process` handles every command in the list above. Command words work in any case, extra spaces are fine, and an empty line returns `Type a command.`
2. `deposit` / `withdraw` replies start with `Deposited` / `Withdrew`. Amounts are converted with `float()`.
3. `report <owner> <month>` returns several lines: `Budget report for <owner>, <month>`, then the lines from `budget_report` (using the `BUDGETS` dict), then `Total spent: <total with 2 decimals>`.
4. `save <file>` writes the bank with `save_bank`. `load <file>` **replaces the contents** of the `bank` dict it receives (`bank.clear()` then `bank.update(...)`), so the caller's dict really changes.
5. Any `ValueError` becomes a reply that starts with `Error: ` followed by the message. A missing argument (`IndexError`) becomes `Error: the command '<command>' needs more details.` An unknown command is answered with a message that names it.
6. `main()` prints `=== Bank & Budget Tracker ===`, then loops: `input("bank> ")`, `quit` (any case) or running out of input ends the loop, otherwise it prints the reply. Finally it prints `Goodbye!`. Start it under `if __name__ == "__main__":`.

```text stdin
open Mira 500
deposit Mira 300 salary 2025-01-01
withdraw Mira 120 food 2025-01-05
withdraw Mira 75 fun 2025-01-12
withdraw Mira 9000 rent 2025-01-15
report Mira 2025-01
save ledger.json
open Tom 10
load ledger.json
balance Mira
balance Tom
quit
```

```python starter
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


BUDGETS = {"food": 200, "fun": 50, "rent": 800}


def get_account(bank, owner):
    if owner not in bank:
        raise ValueError(f"No account for {owner}")
    return bank[owner]


def process(bank, line):
    parts = line.split()
    if not parts:
        return "Type a command."
    command = parts[0].lower()
    # TODO 1: wrap the commands below in try / except
    #         - IndexError (a missing argument)  -> return "Error: the command '<command>' needs more details."
    #         - ValueError (bad number, overdraft, unknown account ...) -> return "Error: " + the message
    if command == "open":
        balance = float(parts[2]) if len(parts) > 2 else 0
        open_account(bank, parts[1], balance)
        return f"Opened an account for {parts[1]}."
    if command == "balance":
        return describe_account(get_account(bank, parts[1]))
    # TODO 2: "deposit <owner> <amount> <category> <date>" and "withdraw <owner> <amount> <category> <date>"
    #         use get_account, deposit/withdraw and return a message that starts with "Deposited" / "Withdrew"
    # TODO 3: "report <owner> <month>": the first line is "Budget report for <owner>, <month>", then budget_report(...)
    #         using BUDGETS, then the last line "Total spent: 0.00" (with the real total)
    # TODO 4: "save <file>" and "load <file>" (load replaces the contents of the bank dict: bank.clear() and bank.update(...))
    return f"Unknown command '{command}'. Try: open, balance, deposit, withdraw, report, save, load, quit."


def main():
    bank = {}
    print("=== Bank & Budget Tracker ===")
    # TODO 5: loop: read a line with input("bank> "), stop on "quit" (any case) or EOFError,
    #         otherwise print(process(bank, line))
    print("Goodbye!")


# TODO 6: call main() only when the file is run directly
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


BUDGETS = {"food": 200, "fun": 50, "rent": 800}


def get_account(bank, owner):
    if owner not in bank:
        raise ValueError(f"No account for {owner}")
    return bank[owner]


def process(bank, line):
    parts = line.split()
    if not parts:
        return "Type a command."
    command = parts[0].lower()
    try:
        if command == "open":
            balance = float(parts[2]) if len(parts) > 2 else 0
            open_account(bank, parts[1], balance)
            return f"Opened an account for {parts[1]}."
        if command == "balance":
            return describe_account(get_account(bank, parts[1]))
        if command == "deposit":
            account = get_account(bank, parts[1])
            balance = deposit(account, float(parts[2]), parts[3], parts[4])
            return f"Deposited {float(parts[2]):.2f} gold. Balance: {balance:.2f}"
        if command == "withdraw":
            account = get_account(bank, parts[1])
            balance = withdraw(account, float(parts[2]), parts[3], parts[4])
            return f"Withdrew {float(parts[2]):.2f} gold. Balance: {balance:.2f}"
        if command == "report":
            account = get_account(bank, parts[1])
            totals = spending_by_category(account, parts[2])
            lines = [f"Budget report for {parts[1]}, {parts[2]}"]
            lines += budget_report(totals, BUDGETS)
            lines.append(f"Total spent: {sum(totals.values()):.2f}")
            return "\n".join(lines)
        if command == "save":
            save_bank(bank, parts[1])
            return f"Saved {len(bank)} account(s) to {parts[1]}."
        if command == "load":
            loaded = load_bank(parts[1])
            bank.clear()
            bank.update(loaded)
            return f"Loaded {len(bank)} account(s) from {parts[1]}."
    except IndexError:
        return f"Error: the command '{command}' needs more details."
    except ValueError as error:
        return f"Error: {error}"
    return f"Unknown command '{command}'. Try: open, balance, deposit, withdraw, report, save, load, quit."


def main():
    bank = {}
    print("=== Bank & Budget Tracker ===")
    while True:
        try:
            line = input("bank> ")
        except EOFError:
            break
        if line.strip().lower() == "quit":
            break
        print(process(bank, line))
    print("Goodbye!")


if __name__ == "__main__":
    main()
```

```python tests
import builtins
import contextlib
import io
import json
import os


def play(commands):
    """Run main() with scripted input and return everything it printed."""
    pending = list(commands)

    def fake_input(prompt=""):
        if not pending:
            raise EOFError
        line = pending.pop(0)
        print(prompt + line)
        return line

    real_input = builtins.input
    builtins.input = fake_input
    buffer = io.StringIO()
    try:
        with contextlib.redirect_stdout(buffer):
            main()
    except EOFError:
        raise AssertionError("main() crashed with EOFError when the input ran out. Catch it with try / except EOFError and end the loop")
    finally:
        builtins.input = real_input
    return buffer.getvalue()


def prepared():
    bank = {}
    process(bank, "open Mira 100")
    return bank


def test_open_and_balance():
    bank = {}
    process(bank, "open Mira 100")
    assert bank["Mira"]["balance"] == 100, "'open Mira 100' should open an account with 100 gold"
    process(bank, "open Tom")
    assert bank["Tom"]["balance"] == 0, "'open Tom' opens an empty account"
    assert process(bank, "balance Mira") == "Mira: 100.00 gold", "'balance Mira' should answer with describe_account()"


def test_deposit_and_withdraw_commands():
    bank = prepared()
    reply = process(bank, "deposit Mira 50 salary 2025-01-02")
    assert reply.startswith("Deposited"), f"A deposit should answer with a message starting with 'Deposited', got {reply!r}"
    reply = process(bank, "withdraw Mira 30.5 food 2025-01-05")
    assert reply.startswith("Withdrew"), f"A withdrawal should answer with a message starting with 'Withdrew', got {reply!r}"
    assert bank["Mira"]["balance"] == 119.5, f"100 + 50 - 30.5 = 119.5, got {bank['Mira']['balance']!r}"
    assert bank["Mira"]["transactions"][1]["category"] == "food", "The category and date from the command belong in the transaction"
    assert bank["Mira"]["transactions"][1]["date"] == "2025-01-05", "The date from the command belongs in the transaction"


def test_errors_are_messages_not_crashes():
    bank = prepared()
    for line in ["withdraw Mira 500 rent 2025-01-06", "deposit Mira -5 gift 2025-01-06", "deposit Mira abc gift 2025-01-06", "balance Nobody", "open Mira 5"]:
        reply = process(bank, line)
        assert reply.startswith("Error:"), f"{line!r} should answer with a message starting with 'Error:', got {reply!r}"
    assert bank["Mira"]["balance"] == 100, "Refused commands must not change the balance"
    assert bank["Mira"]["transactions"] == [], "Refused commands must not be recorded"


def test_missing_arguments():
    bank = prepared()
    for line in ["deposit", "open", "withdraw Mira 5", "balance"]:
        reply = process(bank, line)
        assert reply.startswith("Error:"), f"{line!r} is missing details: answer with 'Error: ...' instead of crashing, got {reply!r}"


def test_unknown_and_empty_commands():
    bank = prepared()
    assert "dance" in process(bank, "dance now"), "An unknown command should be mentioned in the answer"
    assert not process(bank, "dance now").startswith("Error"), "An unknown command is not an Error: reply, it is its own message"
    assert process(bank, "   ") == "Type a command.", "An empty line should answer 'Type a command.'"


def test_commands_ignore_case_and_spaces():
    bank = {}
    process(bank, "  OPEN   Mira   40 ")
    assert bank["Mira"]["balance"] == 40, "The command word should work in any case, with extra spaces"


def test_report_command():
    bank = prepared()
    process(bank, "withdraw Mira 60 food 2025-01-05")
    process(bank, "withdraw Mira 15 fun 2025-01-06")
    process(bank, "withdraw Mira 10 food 2025-02-01")
    lines = process(bank, "report Mira 2025-01").splitlines()
    assert lines[0] == "Budget report for Mira, 2025-01", f"The first line should be 'Budget report for Mira, 2025-01', got {lines[0]!r}"
    words = [line.split() for line in lines[1:-1]]
    assert ["food", "60.00", "/", "200.00", "ok"] in words, f"The report should hold the food line, got {lines!r}"
    assert ["fun", "15.00", "/", "50.00", "ok"] in words, "The report should hold the fun line"
    assert ["rent", "0.00", "/", "800.00", "ok"] in words, "BUDGETS has a rent limit, so rent should be listed too"
    assert lines[-1] == "Total spent: 75.00", f"The last line should be 'Total spent: 75.00', got {lines[-1]!r}"


def test_report_for_unknown_account():
    assert process({}, "report Ghost 2025-01").startswith("Error:"), "A report for an unknown account should answer with 'Error: ...'"


def test_save_and_load_commands():
    bank = prepared()
    process(bank, "deposit Mira 25 gift 2025-01-02")
    reply = process(bank, "save cmd_ledger.json")
    assert not reply.startswith("Error"), f"Saving should work, got {reply!r}"
    with open("cmd_ledger.json") as f:
        assert json.load(f) == bank, "The file should hold the bank as JSON"
    other = {"Zed": create_account("Zed")}
    reply = process(other, "load cmd_ledger.json")
    assert not reply.startswith("Error"), f"Loading should work, got {reply!r}"
    assert list(other) == ["Mira"] and other["Mira"]["balance"] == 125, "load should REPLACE the contents of the bank dict you were given (bank.clear() then bank.update(...))"


def test_load_a_missing_file():
    bank = prepared()
    process(bank, "load nothing_here.json")
    assert bank == {}, "Loading a file that does not exist gives an empty bank (load_bank returns {})"


def test_main_session():
    out = play(["open Mira 100", "deposit Mira 20 gift 2025-03-01", "balance Mira", "withdraw Mira 500 rent 2025-03-02", "quit", "balance Mira"])
    assert "=== Bank & Budget Tracker ===" in out, "main() should print the title === Bank & Budget Tracker ==="
    assert "bank> open Mira 100" in out, 'The prompt is "bank> "'
    assert "Mira: 120.00 gold" in out, "The balance command should show 120.00 gold"
    assert "Error:" in out, "The overdraft should have been answered with an Error"
    assert out.count("Mira: ") == 1, "After quit the loop must stop, so the last balance command is never read"
    assert out.rstrip().endswith("Goodbye!"), "The last line should be Goodbye!"


def test_main_survives_running_out_of_input():
    out = play(["open Tom 5"])
    assert out.rstrip().endswith("Goodbye!"), "When the input runs out (EOFError) the program should say Goodbye! and end"


def test_the_prepared_session():
    assert "=== Bank & Budget Tracker ===" in OUTPUT, "Run the program: main() must be called under if __name__ == \"__main__\":"
    assert "Budget report for Mira, 2025-01" in OUTPUT, "The prepared session asks for a report"
    assert "OVER" in OUTPUT, "In the prepared session Mira overspends her fun budget"
    assert "Loaded 1 account(s)" in OUTPUT, "The prepared session saves the ledger and loads it back"
    assert OUTPUT.rstrip().endswith("Goodbye!"), "The prepared session ends with quit"
```

## Hints
- Start with a `try:` around all the `if command == ...` branches, then add `except IndexError:` and `except ValueError as error:` that return the error replies.
- `deposit`: `account = get_account(bank, parts[1])`, then `deposit(account, float(parts[2]), parts[3], parts[4])`. `withdraw` is the same with `withdraw`. For the report, `sum(totals.values())` gives the total.
- `load`: `loaded = load_bank(parts[1])`, then `bank.clear()` and `bank.update(loaded)`. Do not write `bank = loaded`: that would only rebind the local name.
