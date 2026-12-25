# Wave 3 brief: single leg, curls, flies, triceps (37 lifts)

For the lead of wave 3, starting with no other context. Read first: `docs/MOVES-PLAN.md`, `.claude/skills/exercise-check/SKILL.md` and its `literature.md`, `docs/research/BRIEF.md`, `docs/WAVE-2.md`, `docs/review/wave1-round3.md` and `docs/review/wave1-sources.md`.

## The lifts

| Family | File to write | Lifts |
|---|---|---|
| Single leg, hamstring curls and calves (12) | `docs/research/wave3-legs.json` | Bulgarian Split Squat, Walking Lunge, Reverse Lunge, Step-Up, Lying Leg Curl, Seated Leg Curl, Nordic Curl, Glute-Ham Raise, Standing Calf Raise, Seated Calf Raise, Leg Press Calf Raise, Donkey Calf Raise |
| Chest flies (5) and triceps extensions (6) | `docs/research/wave3-fly-triceps.json` | Dumbbell Fly, Incline Dumbbell Fly, Cable Crossover, Low-to-High Cable Fly, Pec Deck Machine, Triceps Pushdown (Rope), Triceps Pushdown (Bar), Skull Crusher, Overhead Dumbbell Extension, Overhead Cable Extension, Triceps Kickback |
| Curls and forearms (14) | `docs/research/wave3-curls.json` | Barbell Curl, EZ-Bar Curl, Dumbbell Curl, Hammer Curl, Incline Dumbbell Curl, Preacher Curl, Concentration Curl, Cable Curl, Spider Curl, Bayesian Cable Curl, Rope Hammer Curl, Wrist Curl, Reverse Wrist Curl, Reverse Curl |

## Watch for

- **Lunges.** `lungeWalk` and `lungeRev` are in `HOLD`: redraw them, pass every check, then take them off the list. The two legs do different work, so show the front leg as the one trained. The planted foot must not slide.
- **Curls look alike.** Eleven curls must be told apart in the small list picture by body position, bench, cable direction and grip.
- **Flies move across the body**, which a side view hides. Pick a second angle for the family that shows the arms open and close, and match what wave 2 used for the bench.
- **Fixed elbow bend in flies, fixed upper arm in curls and extensions.** Each can be measured, so make it a test.
- **Small ranges** (calves, wrists) must still be readable at list size.
- **Knee pads and pivots** on curl machines line up with the knee.
- **Safety:** Nordic curl and skull crusher need a safe way to stop a rep. Pregnancy note on everything face down or lying on the back.

## Working alongside the other waves

Waves 2, 3 and 4 run at the same time and all touch `moves.js`, `guide/rep.js`, `guide/grip.js` and `tools/check_motion.mjs`.

- **Research first.** Start the researchers straight away. Before drawing, merge `origin/claude/wave-2-push-row`: it holds new drawing code and tests you should reuse, not rebuild.
- Keep your poses, timing and grips together in one block marked with your wave number, after the existing ones. Do not reorder or reformat other lines.
- Change shared drawing code only when a lift needs it, in its own commit, and rerun every check on all finished lifts, not only yours.
- On a merge conflict keep both sides, then rerun every check.

## Who does what

As in the table in `docs/WAVE-2.md`: the lead draws, tests and merges; Sonnet researchers, one per family, at most three at once, each write one json file; a fresh, read-only Opus reviewer per family. At most two fix rounds. What still fails goes on the owner's list.

## Rules

- Work on your own branch, never on `main`: that is the live site, and the owner says when each wave goes live.
- **A trainer's check does not hold a wave back.** List what a trainer should look at, and carry on.
- **Open every source and find the sentence that supports each note.** Wave 1 had citations that did not say what the note claimed (`docs/review/wave1-sources.md`). Mark what could not be opened "extract". A lift resting only on extracts is not finished.
- No new dependencies, no build step, no pull request unless the owner asks.
- The repository is public: no personal details in files, commits or web requests.
- Finish with: what passed, what did not, what nobody could check, a short list for a trainer, and pictures for the owner to look at. Then stop.
