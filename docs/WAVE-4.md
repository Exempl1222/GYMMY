# Wave 4 brief: core, Olympic and full body, cardio (30 lifts)

For the lead of wave 4, starting with no other context. Read first: `docs/MOVES-PLAN.md`, `.claude/skills/exercise-check/SKILL.md` and its `literature.md`, `docs/research/BRIEF.md`, `docs/WAVE-2.md`, `docs/review/wave1-round3.md` and `docs/review/wave1-sources.md`.

## The lifts

| Family | File to write | Lifts |
|---|---|---|
| Core (14) | `docs/research/wave4-core.json` | Plank, Side Plank, Crunch, Cable Crunch, Hanging Leg Raise, Hanging Knee Raise, Ab Wheel Rollout, Russian Twist, Sit-Up, Bicycle Crunch, Dead Bug, Pallof Press, Cable Woodchop, Mountain Climbers |
| Olympic, carries and full body (7) | `docs/research/wave4-full.json` | Power Clean, Snatch, Thruster, Turkish Get-Up, Sled Push, Farmer's Carry, Burpees |
| Cardio (9) | `docs/research/wave4-cardio.json` | Treadmill Run, Incline Walk, Stationary Bike, Rowing Machine, Elliptical, Stair Climber, Jump Rope, Swimming, Battle Ropes |

## Watch for

- **Held drawings.** `burpee`, `row`, `bike` and `sled` are in `HOLD`: redraw them, pass every check, then take them off the list.
- **Power clean and snatch are the riskiest drawings in the app.** Get the phase order and joint angles from measured lifters. If one cannot be made right in two rounds, leave it on the owner's list: a muscle map is better than a wrong pull. Say plainly that these are best learned with a coach.
- **Core bends the spine on purpose.** Say in each record whether the spine bends, twists or stays still, and test the still ones. Record both sides where sources disagree on sit-ups and twisting.
- **Holds** (planks, Pallof press) barely move. Show set-up, hold and what to feel, and do not invent movement.
- **Twists** need a second angle that shows the turn.
- **Cardio is a cycle, not a rep.** Show one full loop that joins up smoothly, both sides, feet planted when they should be. Phase notes describe the stride or stroke. Keep claims to form, not heart health or calories.
- **Turkish Get-Up** needs more than four phases. Check that they fit one phone screen before drawing.
- **Pregnancy note** on everything face down or lying on the back, and on heavy barbell lifts the breath-hold and pelvic floor wording.

## Working alongside the other waves

Waves 2, 3 and 4 run at the same time and all touch `moves.js`, `guide/rep.js`, `guide/grip.js` and `tools/check_motion.mjs`.

- **Research first.** Start the researchers straight away. Before drawing, merge `origin/claude/wave-2-push-row`: it holds new drawing code and tests you should reuse, not rebuild. Merge `origin/claude/wave-3-isolation` too before your final checks, if it is finished.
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
