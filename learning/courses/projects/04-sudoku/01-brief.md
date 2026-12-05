---
title: The Quest Brief
type: reading
runtime: any
xp: 5
---
Deep in the guild library hangs a famous puzzle: a 9×9 grid, some numbers already carved into it, and a challenge for any adventurer. **Fill every empty square with the digits 1 to 9 so that no digit repeats in any row, any column, or any of the nine 3×3 boxes.** You know it as **Sudoku**.

Humans solve it by staring and thinking. In this quest you will teach the computer to do it with a classic technique called **backtracking**.

## What you will build

| Milestone | New spell |
|---|---|
| Reading the Grid | `parse_puzzle` turns an 81-character string into a 9×9 list of lists |
| Printing the Grid | `print_grid` draws the board with box lines |
| Is This Move Allowed? | `is_valid(grid, row, col, n)` checks the row, column and box |
| Finding Empty Cells | `find_empty(grid)` finds the next square to fill |
| A Taste of Recursion | functions that call themselves (a short detour with tiny examples) |
| Backtracking | `solve(grid)`: guess, go deeper, undo when stuck |
| Finish the Project | solve an easy and a harder puzzle, and spot an impossible one |

As always, every milestone starts with **your code from the milestone before**.

## How a puzzle is written down

A puzzle is a string of 81 characters, one row after another. A digit is a given clue, a `.` (or a `0`) is an empty square:

```text
530070000600195000098000060800060003400803001700020006060000280000419005000080079
```

Your program will turn that into a nice board and, in the end, fill it in:

```text
5 3 4 | 6 7 8 | 9 1 2
6 7 2 | 1 9 5 | 3 4 8
1 9 8 | 3 4 2 | 5 6 7
------+-------+------
8 5 9 | 7 6 1 | 4 2 3
4 2 6 | 8 5 3 | 7 9 1
7 1 3 | 9 2 4 | 8 5 6
------+-------+------
9 6 1 | 5 3 7 | 2 8 4
2 8 7 | 4 1 9 | 6 3 5
3 4 5 | 2 8 6 | 1 7 9
```

## The big idea

The computer will not be clever. It will be **patient**. It walks to the first empty square, tries the digit 1, then 2, then 3, and so on. If a digit is allowed, it writes it down and moves on to the next square. If it gets stuck later, it **backs up**, erases its last guess and tries the next digit. That is backtracking, and it is also how mazes, chess puzzles and many real-world planners are solved.

You will meet recursion on the way. It sounds scary, but it is just a function that asks a smaller copy of itself for help. You will see it in action in a small detour before the solver.

Grab your lantern. The grid awaits.
