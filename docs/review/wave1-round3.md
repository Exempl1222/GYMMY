# Wave 1, round 3: motion, sources, grips, accessibility

An independent reviewer (fresh context, first use of the `exercise-check` skill) passed 20 of 26 lifts. What it found, and what was done:

| Finding | Done |
|---|---|
| Mixed-grip note implied straight arms prevent a biceps tear; its source says the opposite | Reworded in deadlift, sumo and rack pull, and in the skill. Full paper read |
| Deadlift started with more knee bend than sumo, against Escamilla 2000 | Hips higher, knees 69 (deadlift) and 75 (sumo); sumo trunk 8 to 9 degrees more upright |
| Knees still bent as the bar passed them | 49 to 36 degrees, sumo 46 to 42. Measured 25 and 21: see the known gap in the skill's `literature.md` |
| Straight-arm pulldown: two mistakes not in the cited page | Labelled coaching judgement; upright or hinged recorded as a disagreement |
| Dead hang and deadlift rested on search extracts | Pages opened. Extracts across all lifts: 58 to 30 |
| Hip thrust hamstrings marked holding while lowering | Lengthening |
| Breath, speed and current step unclear to a screen reader; paused steps showed their first frame | Fixed |
| `check_motion` passed reps played backwards, cut short, too fast, or with sliding feet | Each now fails, tested by breaking copies on purpose |
| `frames.mjs` cropped the top of pull-ups | Uses the app's own framing |

Found while fixing: "long torso suits sumo" was not in its source (the guide says there is no easy way to know), a kickback source that never mentions the lift, and a stall in the close-grip pulldown.

Not checked: a real phone, a real screen reader, a trainer's eye, ExRx pages (they refuse automated readers).
