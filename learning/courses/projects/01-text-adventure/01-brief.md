---
title: "The Quest Brief"
type: reading
runtime: any
xp: 5
---

Deep beneath the old hills lies **The Lost Crypt**: cold, dusty, and rumoured to hide a vault full of treasure. Nobody has come back with the key. You are about to build the game that sends the player in.

## What you will build

A real **text adventure** you can play right here in the console. The player types commands, the game answers. You write every part of it:

| Milestone | You build |
|---|---|
| Mapping the Crypt | the rooms, stored in a dict of dicts, and a function that describes a room |
| Moving Around | the game state and a `move()` function |
| Items and Inventory | picking things up, and a pack to carry them |
| The Command Parser | turning `"take the key"` into something the game understands |
| The Game Loop | `main()`, which reads commands with `input()` until the player quits |
| Finish the Project | a locked door, a win condition and a move counter |

## How projects work

Each milestone is a short quest with **tests**. Your code **accumulates**: the starter of every milestone is your finished code from the one before, plus `# TODO` markers for the new part. You never start from zero.

The program is split into **functions** (`describe_room(room)`, `move(state, direction)`, `parse(command)`, ...). That is how professionals build programs: small pieces that can each be tested on their own, and a short `main()` that ties them together.

## The finished game

This is a real run of the finished program. The lines after `>` are what the player typed:

```text
=== The Lost Crypt ===
The Entrance Hall
Cold air drifts through a cracked doorway. Torches flicker on the walls.
Exits: north
You see: torch
> help
Commands: look, go <direction>, take <item>, inventory, help, quit
> take torch
You take the torch.
> go north
The Crypt
Stone coffins line the walls. A heavy iron door stands to the north.
Exits: east, north, south, west
> go north
The iron door is locked. Perhaps a key is hidden somewhere.
> go east
The Library
Dusty shelves sag under rotting books. Something glints in a hollow tome.
Exits: west
You see: key, scroll
> take key
You take the key.
> go west
The Crypt
Stone coffins line the walls. A heavy iron door stands to the north.
Exits: east, north, south, west
> go north
The Vault
Gold glitters in the torchlight. The treasure of the crypt is yours!
Exits: south
You win! The treasure is yours after 4 moves.
```

Ready? Take a torch, adventurer. Mark this brief as read to begin the first milestone.
