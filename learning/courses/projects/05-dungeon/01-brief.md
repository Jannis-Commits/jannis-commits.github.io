---
title: The Quest Brief
type: reading
runtime: any
xp: 5
---
Deep below the guild hall lies a dungeon that **nobody has ever drawn**. Rumour says it changes every night, so a mapmaker with a quill would go broke. You will build a **mapmaker spell** instead: a program that conjures a fresh dungeon from a single number (the *seed*) and then finds the quickest way from the entrance to the treasure.

## What you will build

A map is a grid of characters:

| Char | Meaning |
|---|---|
| `#` | solid rock (wall) |
| (space) | open floor of a room or corridor |
| `E` | the entrance |
| `T` | the treasure |
| `.` | the shortest path from `E` to `T` |

Here is what your finished program prints (40 columns, 20 rows, seed 2024):

```text
########################################
#########################         ######
###########....                   ######
###########.##.                   ######
###########.##....   ###################
###########.#####.######################
#########  .. ###.######################
#########   . ###.##       #     #######
#########   . ###.##...E         #######
#########   . ###....            #######
#########   . ##############     #######
############.###      #######  #########
############.###      ###         ######
############.###                  ######
############.###                  ######
##########  .  #      ###         ######
##########  T  #########################
##########     #########################
########################################
########################################
Steps from E to T: 35
```

## The milestones

1. **The Empty Grid**: a list of lists, all rock.
2. **Carving Rooms**: random rectangles from `random.Random(seed)`, never overlapping.
3. **Digging Corridors**: L-shaped tunnels between room centres.
4. **Drawing the Map**: turn the grid into text and print it.
5. **Breadth-First Search**: a classic algorithm with `collections.deque` finds the shortest route.
6. **Marking the Path**: draw the route with `.`.
7. **Finish the Project**: wrap it all in one function and run it on a fresh dungeon.

Every milestone starts with the code you finished in the one before, so the program grows step by step. Only the Python standard library is needed.

> **Why a seed?** `random.Random(2024)` always produces the same "random" numbers, so the same seed always gives the same dungeon. Share a seed with a friend and you both explore the same map.

Ready? Grab your quill. Continue to the first milestone.
