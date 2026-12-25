# Wave 2 brief: bench, overhead press, rows (35 lifts)

For the lead of wave 2, starting with no other context. Read first: `docs/MOVES-PLAN.md`, `.claude/skills/exercise-check/SKILL.md` and its `literature.md`, `docs/research/BRIEF.md`, `docs/review/wave1-round3.md`.

## The lifts

| Family | File to write | Lifts |
|---|---|---|
| Bench, push-up and dips (13) | `docs/research/wave2-bench.json` | Barbell Bench Press, Incline Barbell Bench Press, Decline Bench Press, Dumbbell Bench Press, Incline Dumbbell Press, Chest Press Machine, Smith Machine Bench Press, Close-Grip Bench Press, Push-Up, Diamond Push-Up, Chest Dips, Triceps Dips, Bench Dips |
| Overhead press and raises (11) | `docs/research/wave2-press.json` | Overhead Press, Dumbbell Shoulder Press, Arnold Press, Machine Shoulder Press, Push Press, Lateral Raise, Cable Lateral Raise, Front Raise, Upright Row, Barbell Shrug, Dumbbell Shrug |
| Rows and rear shoulders (11) | `docs/research/wave2-row.json` | Barbell Row, Pendlay Row, Dumbbell Row, T-Bar Row, Seated Cable Row, Chest-Supported Row, Machine Row, Inverted Row, Rear Delt Fly, Reverse Pec Deck, Face Pull |

## Who does what

| Role | Model | How many | Output |
|---|---|---|---|
| Lead | session model | 1 | poses in `moves.js`, timing in `guide/rep.js`, grips in `guide/grip.js`, tests, merges |
| Form researcher | Sonnet | 3, one per family, at the same time | its own json file only |
| Reviewer | Opus, fresh context, read only | 1 per family, after the lead's own checks pass | a report in the skill's format, saved to `docs/review/` |

1. Researchers start together. While they work, the lead plans poses and second angles, and edits no research file.
2. The lead checks each record against its sources before drawing from it, then draws one family at a time.
3. Run every command in the skill, look at `frames.mjs` pictures of both bodies, fix, then send to a reviewer.
4. At most two fix rounds. What still fails goes on the owner's list.

## Watch for

- **Elbows near straight.** Presses and rows will snap at lockout the way pulldowns did. Pace the elbow, as `vpull` does.
- **Three kinds of bench.** Flat, incline and decline must be told apart in the small list picture. So must overhead press and push press, and the five rows with a similar hinge.
- **Lying lifts** need a second angle that shows the chest: from above, or a standing muscle map. Pick one for the family and keep it.
- **Barbell bench safety:** safeties or a spotter, thumb round the bar, collars. Pregnancy note on everything face down or lying on the back.
- **Shoulders:** upright row height, dips depth and behind-the-neck pressing are where sources disagree. Record both sides and take the cautious default.
- **`rowDb` is in `HOLD`.** Redraw it, pass every check, then take it off the list.
- **Every new lift** needs a line in `WAY` in `tools/check_motion.mjs` and a grip picture if the hands hold the load.
- Open pages, not snippets. A lift whose sources are all search extracts is not finished.

## Rules

- Work on your own branch, never on `main`: that is the live site, and only the owner says when it changes.
- No new dependencies, no build step, no pull request unless the owner asks.
- `claude/quirky-ride-tpkfvv` holds wave 1 and may still change. Merge it in before the final checks.
- The repository is public: no personal details in files, commits or web requests.
- Finish with: what passed, what did not, what nobody could check, and pictures for the owner to look at. Then stop.
