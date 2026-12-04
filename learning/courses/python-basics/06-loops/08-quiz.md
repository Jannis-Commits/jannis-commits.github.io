---
title: Checkpoint
type: quiz
runtime: any
xp: 10
---
Loop time! Answer every question correctly to pass.

```quiz
? Which numbers does `range(2, 10, 3)` produce?
- 2, 5, 8, 10
* 2, 5, 8
- 3, 6, 9
- 2, 3, 4, 5, 6, 7, 8, 9
> It starts at 2 and jumps by 3: 2, 5, 8. The next jump would give 11, which is past the stop value 10, so the range ends. The stop value itself is never included.
```

```quiz
? What is the danger of a `while` loop?
- It can only count upwards
- It is slower than `for` by a factor of ten
* If nothing makes its condition false, it never ends
- It cannot use `if` inside
> A `while` loop keeps going as long as its condition is true. If the loop body never changes anything that affects the condition, you get an infinite loop. Always know what makes the loop stop.
```

```quiz
? What does `continue` do inside a loop?
- It ends the whole loop
* It skips the rest of the current round and goes on with the next one
- It restarts the program
- It does nothing, it is only a comment
> `continue` jumps straight to the next round. `break` is the keyword that ends the loop completely.
```

```quiz
? An outer loop runs 4 times and, inside it, an inner loop runs 5 times. How many times does the inner loop's body run in total?
- 9
- 5
* 20
- 4
> The inner loop runs completely for every outer round: 4 x 5 = 20 times.
```
