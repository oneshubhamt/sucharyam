# `content/`

The library ([DATA §1](../docs/DATA.md)): today the exercises, their movements, the figure's people, plans, measures and the list of sounds; foods, nutrients and reference tables from phase 2. Typed TypeScript or JSON, each table with its source, validated by tests and loaded per screen; its types come from `source/domain/`, and the app reaches it through `source/app/library.ts`. Nothing is bundled until its licence is cleared ([NUTRITION §2](../docs/NUTRITION.md)).

- `exercises/`: one file an exercise, with every version it has had.
- `movements/`: how the figure does each (below). `figure/`: its people and their finished movements, written by tools and never by hand; `bodies.ts`, `joints.ts` and `muscles.ts` are what they share.
- `plans/`, `measures.ts` (every measure the app can record), and `sounds/` (written by `npm run sounds`).

## Movements

`movements/` holds each movement as it is written, one file each, or one for a few that are alike: key poses, what of the body rests on what, what bears weight, arrows, views. `movements/movement.ts` says what each means; `movements/shared.ts` has what several share, such as lying on the back. The app never reads them.

1. Write the movement and name it in `movements.ts`. Several versions of one movement are one function, as in `movements/sit-to-stand.ts`.
2. `npm run figure:movements -- <name>` settles it on each of the four people (`tools/figure/`) and writes `figure/showings/<name>/<person>.json`, which the app plays. Its rules, and the mistakes already made, are in [FIGURE](../docs/FIGURE.md), and those of the exercise's words, ranges and sources in [EXERCISE_RULES](../docs/EXERCISE_RULES.md): read both first. Without a name it does them all, a few seconds' work.
3. `node --test tools/figure/ content/` says, person by person, what floats, sinks, is buried or pinched, jumps or is off balance, against `tools/figure/limits.ts`; `node --test tests/exercises.test.ts` holds each to its own ranges. The first also fails while a finished movement is not what the tools make now.
4. `npm run figure:pictures` draws the still pictures again, for phones that cannot draw the figure; also after a change in how it is drawn.
