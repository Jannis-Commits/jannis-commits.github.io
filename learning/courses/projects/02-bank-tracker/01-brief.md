---
title: "The Quest Brief"
type: reading
runtime: any
xp: 5
---

The guild treasurer is drowning in scraps of parchment. Who paid what? Who is over budget? Where did the gold go? Your job: build the **Bank & Budget Tracker** that keeps the books.

## What you will build

A small banking program that you operate with typed commands. It keeps accounts, moves gold in and out, refuses nonsense, reports spending per category and remembers everything in a file.

| Milestone | You build |
|---|---|
| Opening Accounts | accounts as dicts, and a bank that holds them |
| Deposits and Withdrawals | transactions that change the balance and leave a record |
| Guarding the Vault | validation: `ValueError` for bad amounts and overdrafts |
| The Monthly Budget | spending grouped by category, compared with limits |
| Saving the Ledger | save and load with the `json` module |
| Finish the Project | a command prompt that ties it all together |

## How projects work

Each milestone is tested, and your code **accumulates**: every starter is your finished code from the milestone before, plus `# TODO` markers for the new part. The program is made of small **functions** so each can be tested on its own, which is how real code is built.

## The finished program

This is a real run of the finished tracker. The lines after `bank>` are what the user typed:

```text
=== Bank & Budget Tracker ===
bank> open Mira 500
Opened an account for Mira.
bank> deposit Mira 300 salary 2025-01-01
Deposited 300.00 gold. Balance: 800.00
bank> withdraw Mira 120 food 2025-01-05
Withdrew 120.00 gold. Balance: 680.00
bank> withdraw Mira 75 fun 2025-01-12
Withdrew 75.00 gold. Balance: 605.00
bank> withdraw Mira 9000 rent 2025-01-15
Error: Insufficient funds: balance is 605.00, tried to withdraw 9000.00
bank> report Mira 2025-01
Budget report for Mira, 2025-01
food         120.00 /    200.00  ok
fun           75.00 /     50.00  OVER
rent           0.00 /    800.00  ok
Total spent: 195.00
bank> save ledger.json
Saved 1 account(s) to ledger.json.
bank> open Tom 10
Opened an account for Tom.
bank> load ledger.json
Loaded 1 account(s) from ledger.json.
bank> balance Mira
Mira: 605.00 gold
bank> balance Tom
Error: No account for Tom
bank> quit
Goodbye!
```

Open the ledger, adventurer. Mark this brief as read to start.
