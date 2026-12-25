# Exercise diagrams: plan and working rules

Status: draft, waiting for the owner's go. No agents have been started.

## Where it stands

- `moves.js` draws all 128 built-in exercises on one mannequin: animated, with key poses, plus a front/back muscle map (main and also working).
- It is wired into the exercise list, the exercise page, and the exercise name during a workout.
- `npm test`: 15 of 16 pass. The failing one is Burpees (hands up to 3 units out of reach while dropping to the floor).
- Muscles were compared with the public-domain free-exercise-db (npm `react-muscle-map`). Main muscles agreed on 81 of 88 name matches; some of those matches were loose, and the rest were compared by hand.
- Not done: a per-exercise form review, a check on a real phone, a review by anyone who coaches lifting.

## Goal

Someone mid-workout opens an exercise and can tell within a few seconds how it moves, what equipment it uses and which muscles it works.

## Done means (every exercise)

1. `npm test` passes: limbs reach, nothing goes through the floor, muscles exist on the map.
2. The key poses match a written form description from a named source, noted in the review log.
3. It cannot be confused with its neighbours (hammer curl or dumbbell curl, front or back squat).
4. It reads at list size (72 px) as well as full size.
5. Main muscles: 1 to 3. Any difference from the reference dataset has a one-line reason in the log.
6. A reviewer who did not draw it has passed it.

## Movements, in four batches

| Batch | Groups | Exercises | Look at first |
|---|---|---|---|
| A Push | Chest, Shoulders, Triceps | 38 | flies look like standing, not lying; plate hides the face in overhead press; chest and triceps dips look alike |
| B Pull | Back, Biceps, Forearms | 32 | hammer, dumbbell and rope curls look alike; pull-up and chin-up grip; wrist curls |
| C Legs | Quads, Hamstrings, Glutes, Calves | 28 | squat plate covers the head; calf raise machine crowds the head; sumo bottom position |
| D Core, cardio, full body | Core, Cardio, Full Body | 30 | Burpees (failing); Russian twist legs; Pallof press direction; power clean and snatch catch |

## Agents

| Role | Model | Owns | Never touches |
|---|---|---|---|
| Lead (coordinator) | main session | engine, body map, tests, merges, this file | - |
| Batch agents, 2 at a time | Sonnet | its own `moves/<batch>.js` and `docs/review/<batch>.md` | engine, app, other batches |
| Reviewer | Opus, fresh context | verdicts only: pass, or fix with a reason | any code |

One shared `moves.js` would have agents overwriting each other, so the lead splits it into an engine and four data files first.

## Cycle

0. Lead: fix Burpees, split the file, turn the contact-sheet script into `tools/`. Tests green.
1. Pilot: batch B only, drawn, reviewed, merged. **Stop: owner looks at the sheet.** Rules get adjusted once, here.
2. Batches A and C in parallel, then D. Each one: agent fixes, tests, contact sheet, reviewer, at most 2 fix rounds.
3. Lead: phone-size check of the whole app, final sheet. **Stop: owner approves before main.**

## Limits

- Work stays on the working branch. Main (which is the live site) only on the owner's yes.
- No new dependencies, no build step, no paid image generation.
- No change to saved workouts, sync or the Worker.
- Engine changes go through the lead, because one can move every drawing.
- After 2 failed fix rounds an exercise goes on the owner's list instead of looping.
- Stop and ask if: tests cannot be made green, sources disagree on form, or the work would go beyond this file.

## Later, not in this cycle

Form cues in words, muscles hit per workout or per week, drawings for custom exercises, warm-up and stretching moves.
