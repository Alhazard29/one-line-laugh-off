# One-Line Laugh-Off

A single-joke entry for the make.fun bounty "The One-Line Laugh-Off".
The program writes one line of comedy to `/output/entry.txt` and nothing else.

[![make.fun bounty](https://make.fun/badge/u-kangdanker-the-one-line-laugh-off-2ad8b2c9.svg)](https://make.fun/bounty/u-kangdanker-the-one-line-laugh-off-2ad8b2c9)
[![rank](https://make.fun/badge/u-kangdanker-the-one-line-laugh-off-2ad8b2c9/Alhazard29/one-line-laugh-off/rank.svg)](https://make.fun/bounty/u-kangdanker-the-one-line-laugh-off-2ad8b2c9)
[![reward](https://make.fun/badge/u-kangdanker-the-one-line-laugh-off-2ad8b2c9/Alhazard29/one-line-laugh-off/reward.svg)](https://make.fun/bounty/u-kangdanker-the-one-line-laugh-off-2ad8b2c9)

## The line

> I hired a personal trainer to motivate me — now I pay $200 a month to disappoint a stranger professionally.

## Run

```sh
node main.ts
```

Needs Node 22 or newer, which runs the TypeScript file directly by
stripping the types. There is nothing to install.

The entry lands in `/output/entry.txt` as UTF-8, one line, no trailing
newline. For a local try-out, point it somewhere else:

```sh
OUTPUT_DIR=./out node main.ts
```

## What the program checks

Before writing, the line has to pass four rules:

- it is not empty
- it is one single line with no control characters
- it has no stray space at either end
- it is at most 200 characters, counted in code points

If any rule fails the program prints the reason and exits with code 1
without writing a file.

## How it was built

The joke came first. The shape is a plain setup, a dash, and a turn
that lands on the last word: paying for motivation becomes paying for
a new person to let down, and "professionally" makes it a service.

The code came second and was kept small on purpose. A first version
wrote the line with a basic length and line-break check. A second
version tightened it: length is counted in code points, control
characters and padding are rejected, and the em dash is built from its
code point so the source stays plain ASCII.

The program only creates the output folder if it is missing and writes
the file. It never changes permissions or ownership, so it runs fine
as an unprivileged user in a folder it does not own. It was tested
that way twice, with byte-identical output both times.

## Layout

- `main.ts` - the whole program
- `README.md` - this file
- `LICENSE` - licence terms

---

Built for [make.fun](https://make.fun/?ref=4zhb3zrh)
