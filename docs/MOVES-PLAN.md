# Exercise guide: plan and working rules

Status: waves 1 and 2 (61 squat, hinge, vertical pull, bench, overhead press and row lifts) are live in the app. Wave 3 (36 single leg, leg curl, calf, fly, triceps and curl lifts) is live too. Spider Curl is drawn but held back: open a page that describes its form, then remove `hold` from its record, its line in `guide/rep.js` from the comment, and add its name back in `guide/grip.js`. Wave 4 (30 core, Olympic, full body and cardio lifts) is drawn and reviewed on `claude/wave-4-core-cardio`, waiting for the owner. The other lifts show a simple drawing marked as not reviewed, and those in `HOLD` in `moves.js` show only their muscles.

Briefs: `docs/WAVE-2.md`, `docs/WAVE-3.md`, `docs/WAVE-4.md`.

**Reviewers: follow the `exercise-check` skill (`.claude/skills/exercise-check/SKILL.md`).** It holds every check in one place.

## Goal

Open any exercise, before or during a workout, and see how the rep moves from two angles, which muscles work hardest at each moment, and what to do and feel at that moment.

## Where it shows

- Exercises list and the "add exercises" picker: a small picture and the main muscles.
- During a workout: the same small picture on the exercise card. Closing the guide returns to the same set.
- Nowhere else. Home, templates and calendar stay as they are.

## One record per exercise

The words, the animation and the hot spots come from the same record, so they cannot drift apart:

    phase -> time, key pose, "do" note, "feel" note, muscles with level 1-3 and squeeze / stretch / hold, sources

The second angle is worked out from the same pose wherever possible. Floor and bench flies need their own drawing.

## Agents

| Role | Model | Makes | Rule |
|---|---|---|---|
| Lead | main session | engine, layout, merges, final call on conflicts | only one allowed to change the engine |
| Form researcher | Sonnet | a sourced brief per exercise, by phase | cites only what it has read; records disagreements |
| Animator | Sonnet | poses, timing, second angle, hot spots | works only from the brief; never invents form |
| Reviewer | Opus, fresh context | pass, or fix with a reason, per exercise | sees rendered frames, text and sources, not the makers' reasoning; edits nothing |

Order for each family: researcher, animator, automatic tests, reviewer, then at most 2 fix rounds. Up to 3 families run at once, each in its own file. An exercise that still fails goes on the owner's list.

## What the reviewer checks

1. **True:** each note is supported by its cited source.
2. **Matches:** the picture at that phase shows what the note says.
3. **Safe:** nothing drawn is a known fault; the usual mistakes are covered.
4. **Muscles:** levels make sense through the rep, and say if they are measured or reasoned.
5. **Clear:** cannot be mistaken for a similar exercise, at small size too.

## Sources

- **Tier 1:** peer-reviewed studies, NSCA, ACSM, ACE.
- **Tier 2:** well-regarded coaches: Stronger by Science, Squat University, Jeff Nippard, Renaissance Periodization, ExRx.
- A form rule needs tier 1, or two independent tier 2 sources. One influencer alone is never enough.
- Agents read text, they do not watch video. A video counts only if its transcript was read. Otherwise it can be offered as a "watch" link, never as evidence.
- Notes are written in our own words, with the source linked.

## What the pilot taught us (now rules)

- **Review pays.** Round 1 failed all three lifts for faults the tests could not see, such as the pulldown bar drawn behind the neck. Every exercise gets the independent review.
- **A fault that can be measured becomes a test.** Already in: squat bar over mid-foot, deadlift bar clear of the knees, pulldown torso still. Each family adds its own.
- **Short notes.** "Do" up to 12 words, "feel" up to 8. All phases must end within one phone screen (743 px on a 390 x 844 phone).
- **Hot spots point at the target.** Grip and bracing muscles never outrank the muscle being trained.
- **Same faults, same family.** The other barbell squats share the old hand and bar position, so wave 1 starts there.
- **Notes set the order of the picture.** If a note says "blades first", the drawing needs a key pose for it.
- **Torso rule.** Each brief says which of hips, spine, shoulder blades and limbs move, and by how much, so nothing is stiff or swinging by accident.
- **Balance is worked out, not drawn.** `squatB`, `hingeB` and `bal` in moves.js find the lean or arm angle that keeps the weight over mid-foot. Use them for every standing barbell lift.
- **Lying lifts** use a standing muscle view as the second angle, because the front view hides the body.
- **Fixed-knee hinges.** Romanian, stiff-leg and good morning hold their knee bend all the way down, and a test keeps the three apart.
- **Every named muscle must be seen.** The side view shows all of them, faded where an arm or weight covers it. Front and back views show what faces you. Run `node tools/check_visible.mjs`; it must report 0 hidden.
- **Colours move like effort.** Each lift has one fixed set of up to five muscles, each at its own level in every phase. Fades take about a second in real time, never a share of the phase. End holds last at least 1 second, except in fast lifts such as the swing.
- **Draw everything in a test.** One test renders every exercise and view on both bodies. Pose tests alone missed a drawing that crashed.
- **One writer per file.** A researcher still saving its file overwrote a lead edit. Edit a record only after its researcher has handed back.
- **Height changes the settings, not the form.** Fit notes cover seat, pads and bar height. No tall or short figure.
- **Two bodies, one movement.** Every form test runs on the male and female figure. Each brief also asks whether evidence supports a real difference; if not, the movement stays shared. Fit notes are written by build (long thighs, short arms), not by sex.
- **Read the paper, not the snippet.** PubMed, PubMed Central, Europe PMC and ANSUR II body data are open in the GYMMY environment. Mark each source "full" or "abstract". Search for women-only studies on every lift, and say so when there are none.
- **Pregnancy note** on lifts done face down or lying on the back.

## Arms that leave the side plane (wave 2)

- Give the pose `Hz` (how far the hand is from the middle of the body) and `pole` (which way the elbow points). The arm is solved in three dimensions, so the side view and every second angle are the same arm and cannot disagree.
- `paced(P, props, {even})` makes nine key poses and shares the pace between hand and elbow, so nothing snaps near a straight arm. `even` holds one elbow bend. `lieB`, `rowB`, `push` and `armTo` build presses, rows, push-ups and raises on top of it.
- Second angles come from the same pose: `front`, `back`, and `chest` or `spine`, which look square on to the body however it leans.
- Bench presses are seen from above, push-ups from below, hinged rows from above the back. These replace the muscle map for the family.

## Single leg, small ranges and curls (wave 3)

- `legB` places the hip from the shin and thigh angles, so a leg bends evenly. `lead:1` lights only the working leg from the front.
- The walking lunge is drawn in world places with a camera that travels (`go`). Test a planted foot against the ground, not the picture.
- `hugB` sweeps the arms at one fixed elbow bend (`bend`, exact on both bodies). Curls and extensions use plain `U` angles, so the upper arm cannot drift.
- A view can be a close-up: `[clip, view, label, centre, zoom, up]` in `guide/rep.js`. Use it for calves and wrists. List pictures can be cropped the same way.
- `grip:1` (palm up) or `-1` (palm down) shows the light finger side of the fist, as in the grip pictures. It is what tells a curl from a reverse curl.

## Curls, twists and loops (wave 4)

- `b` curls the spine between hips and shoulders, `tw` turns the shoulders on the hips. `holds` places hands from the turned chest, so arms follow a twist.
- `lr:1` marks a clip whose two sides differ: both arms light up and front views put left and right where they belong. `alt:1` in `guide/rep.js` lights the left side half a turn later. Notes then describe the right side.
- `cycle` and `gait` make loops: a planted foot moves exactly with the ground, and a test holds it there. `loop:1` plays a loop at one steady speed, `stops:1` holds every position.
- `tugs` draws Olympic pulls from the bar path, shin and arm angle: the hips go wherever that puts them, so the arms stay straight.
- More than five steps switches the notes to one short row each. Seven is the most that fits a phone.
- `top` shows a swimmer from above, head to the right.

## Order of work

| Wave | Family | Exercises | Usual second angle |
|---|---|---|---|
| 1 | Squat and leg press | 7 | front or back |
| 1 | Hinge and glutes | 13 | back |
| 1 | Vertical pull | 6 | side |
| 2 | Bench, push-up and dips | 13 | from above or front |
| 2 | Overhead press and raises | 11 | front |
| 2 | Rows and rear shoulders | 11 | back |
| 3 | Single leg, hamstring curls and calves | 12 | front |
| 3 | Chest flies | 5 | from above or front |
| 3 | Curls and forearms | 14 | front |
| 3 | Triceps extensions | 6 | back |
| 4 | Core | 14 | front |
| 4 | Olympic, carries and full body | 7 | front |
| 4 | Cardio | 9 | front or back |

Total: 128. Wave sizes: 1 = 26, 2 = 35, 3 = 37, 4 = 30.

Not in a wave yet: Assisted Pull-Up. It borrows the Pull-Up drawing, without the knee pad, and shows the "not reviewed" line.

## Owner checkpoints

1. Now: layout and the three pilot exercises.
2. After wave 1: the biggest lifts, where form matters most.
3. Before main, which is the live site. A trainer's check is welcome at any time but does not hold a wave back.

## Limits

- Working branch only. No new dependencies, no build step, no paid image generation.
- No change to saved workouts, sync or the Worker.
- Hot spots are a guide to relative effort within a lift, not a measurement, and the app says so.
- Not medical advice: no injury or rehab claims.
- Stop and ask if sources conflict on safety, tests cannot be made green, or work would go beyond this file.

## Can a body do this?
- Run `node tools/check_joints.mjs`: joint limits, reach, and a held bar never passing through a leg, on both bodies, all the way through the rep. `npm test` fails on anything not accepted there with a reason.
- A drawing listed under `HOLD` in `moves.js` is hidden in the app, and must be fixed or explained before it goes in the guide.
- Hands that work between the legs need `thru:1` (the near leg covers the arm, both hands together). Arms that reach forward need `far:1` so a back view draws them behind the body.
- Bar pulls from the floor use `pull()`, which rests the bar against the legs and works out the hips.
- On the muscle map, colour is effort and the swell is how far a muscle has shortened. A muscle that only holds stays as it was.
- Any lift where the hands hold the load needs a grip in `guide/grip.js`.
