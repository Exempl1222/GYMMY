# Wave 1 review: hinge and glutes (12 lifts)

Checked against the final `wave1-hinge.json` (re-read after its last update). Angles were read from the pose data in `moves.js`, not judged by eye.

| Exercise | Verdict | Main reason |
|---|---|---|
| Romanian Deadlift | **FIX** | Knees drawn at 38 degrees, notes say 15 to 25 |
| Stiff-Leg Deadlift | **FIX** | Knees drawn at 34 degrees, notes say 0 to 15. Looks like a Romanian |
| Good Morning | **FIX** | Women's check says the opposite of its source on hamstrings |
| Rack Pull | **FIX** | Bar floats above the pins; knee numbers wrong |
| Sumo Deadlift | **FIX** | Wrong bar travel figure; back rounding not covered |
| Cable Pull-Through | **FIX** | Knees drawn at 43 degrees, notes say 20 to 30 |
| Kettlebell Swing | **FIX** (text) | Knee range narrower than measured |
| Hip Thrust | **PASS** | One small head-position point |
| Glute Bridge | **FIX** | Top is drawn past a straight line, the lift's own first mistake |
| Cable Kickback | **PASS** | |
| Hip Abduction Machine | **PASS** | One wording point |
| Back Extension | **FIX** (text) | One finding misread |

## Must fix

**1. Romanian and stiff-leg are not clearly different.** Bottom of each rep, as drawn:

| | Knee bend drawn | Knee bend in notes | Torso lean drawn | Hand height |
|---|---|---|---|---|
| Romanian | 38 degrees | 15 to 25 | 74 | 23.8 |
| Stiff-leg | 34 degrees | 0 to 15 | 90 | 20.3 |
| Good morning | 26 (35 on the way) | 17 to 25 | 70 | bar on back |

Straight knees are what define the stiff-leg, and only 4 degrees separate the two. The good morning is clear because the bar is on the back.

Change in `moves.js` (tried in a scratch copy: knees become 22 and 12 degrees, the bar still travels at the same x, and the stiff-leg bar goes lower):
- `rdl`: `h:[-14,45.9],t:78`
- `stiff`: `h:[-12,47.1]`, and the block to `['box',-3,11,11]`. The plate now stops about 4 units above the block, although the set up says the bar rests on it.

Mid-rep the knees reach about 25 (Romanian) and 19 (stiff-leg), slightly over the end values. That is small, but "freeze the knee bend" would be truer if the hips followed a fixed-knee path.

**2. Glute bridge, Lift and Top: hips are above the straight line.** The torso rises at 31 degrees and the thigh at 13, so the hips are about 18 degrees past straight. The record's first mistake is "Pushing hips too high".
- Change: `bridge` second pose to `t:-112,hd:22`. Tried: shoulders, hips and knees line up.

**3. Glute bridge: a loaded bar with nobody holding it.** Arms lie flat on the floor while a barbell sits on the hips.
- Change: put the hands on the bar, or remove the bar and draw the bodyweight version. Setup if the bar stays: "Optional padded bar over hips, held with both hands."

**4. Good morning, `checks.women`: wrong about hamstrings.** It says the study "showed large glute and hamstring forces". [Jaeggi 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11036218/) found the hamstrings had lower forces than the other muscle groups, with semitendinosus nearly inactive. Large glute forces are correct.
- Change: "One modelling study of 8 women at light load showed large glute forces but low hamstring forces. It did not compare technique with men; same cues."

**5. Sumo, `motion` Lock out: "25 to 40% shorter" is wrong.** [Escamilla 2000](https://pubmed.ncbi.nlm.nih.gov/10912892/) says conventional travel was 25 to 40% greater, which makes sumo about 20 to 29% shorter.
- Change: "total bar travel about 20 to 30% shorter than conventional."

**6. Sumo mistakes: nothing on a rounding back.** The final version also dropped "Hips shooting up first".
- Change: replace "Copying someone else's setup" (already covered by the build note and the stance mistake) with: wrong "Back rounding as the bar leaves the floor", fix "Lower the weight; set your back before you push", why "Your back should hold its shape while your hips and knees work." Find a source for it first; I did not find or check one.

## Should fix

**7. Hot spots across the three hinges.**
- **Stiff-leg Lower:** hamstrings 3 while Romanian Hinge back is 2. [Coratella 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC8835508/) found no Romanian against stiff-leg difference on the way down, and says lowering needs less activity than lifting. Change Lower to hamstrings 2, or say in `evidence` that the 3 is for the stretched end point.
- **Good morning Stand:** hamstrings 3 equals the Romanian. [McAllister 2014](https://pubmed.ncbi.nlm.nih.gov/24149748/) found hamstring activity highest in the Romanian and glute-ham raise, and the women's model was low. Change Stand to hamstrings 2 and keep lower back 3. In [Vigotsky 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4304869/) the lower back had the highest average activity. This also helps the three lifts look different.
- **Bottom at 3 (Romanian, good morning):** reasoned from muscle length, not measured. The Romanian says so. Good morning should say "reasoned" too.
- **Drive up and Stand at 3:** supported as an average over the lift. The picture ends upright, where the load on the hips is almost nothing, so red there overstates it. Best fix is to fade to 1 or 2 near the top, as stiff-leg does with its Stand tall phase.
- Overall the changes between phases are sensible. Exact levels remain estimates.

**8. Romanian, `disagreements` "How low".** Coratella's Romanian also started and ended with the plates on the floor. The record says this only for the stiff-leg, so its "Romanian against stiff-leg" result does not test the just-below-knee version taught here. Add: "The study's Romanian also touched the floor." Also add "on the way up" to the muscle comparison, since the difference was not found on the way down.

**9. Rack pull.**
- The rack arm is at height 17 and the bar at 26.5, so the bar floats. Change `['rod',19,17,2,17]` to `['rod',19,25,2,25]` (tried, it meets the bar).
- Knees are drawn at 56 degrees and the notes say 20 to 40. The drawing matches our own deadlift at the same height (57), which is what the cue asks for, so change the text to "knees about 50 to 60 deg (estimate)".
- The bar is drawn level with the kneecap, while the default is just below. Lower it by 2 to 3 units if easy.

**10. Pull-through.** Change `pullthrough` first pose to `h:[-14,45.4]` (knees become 28 degrees).

**11. Kettlebell swing, `motion` Hike: knees "20 to 40 deg".** [Sorensen 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8168984/), already cited, measured knees from about 10 to 48 degrees and hips to about 97 in women handball players. The drawing (49) fits. Change to "knees up to about 50 deg (measured in 23 women)".

**12. Good morning motion.** Drawn lean is 70 degrees; the notes say 75 to 90. Change to "about 70 to 90". The knees bend to 35 and then straighten to 26 while bowing, against the lift's own cue. Use a fixed-knee path.

**13. Sumo, build note 2: "Short arms or long torso often suit sumo", basis "study".** [Cholewa 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6683626/) found only one weak link (sitting height, r = 0.297), in beginners, and its wording contradicts itself. Arm length was measured and did not predict it. Change to "Body shape predicts little; try both styles and keep the one that feels strong."

**14. Back extension, Finish `evidence`: "Upper range showed higher glute and hamstring EMG".** [Andersen 2021](https://pubmed.ncbi.nlm.nih.gov/33948095/) compared the upper part with the other two exercises, not with its own lower part. Change to "In the upper range, glute and hamstring EMG beat the two other exercises tested."

**15. Hip abduction, `checks.men`: "less of the front-side hip muscle".** True only against side-lying raises, not the clamshell ([Paz 2022](https://pubmed.ncbi.nlm.nih.gov/35500965/)). Add "than side-lying raises".

**16. Plain English.** New "why" lines name sources a user will not know: "SBS advises...", "SBS starts there...", "ExRx allows...". Give the reason instead, for example "Knees in line with toes keeps the push going through your feet."

**17. Hip thrust Lockout.** Notes say chin tucked, eyes forward. The head is drawn flat, looking at the ceiling. Tilt it forward about 20 degrees.

## Men, women, tall and short

- Apart from points 4, 13 and 15, the `checks` lines I compared with their sources are fair, including rack pull (226 against 192 kg, height not a predictor), hip thrust, kickback and the swing training study (jump gains 12.9% in men, 6.8% in women).
- "None found in N searches" is honest wording. I could not verify the search counts.

## body-differences.md

I recalculated both tables from the survey files. The figures match. The problems are in the wording.

| Claim | Problem | Change |
|---|---|---|
| "Technique does not change with height" | **Must fix.** Nobody tested it. The one study cited is about proportions, in 11 men, in one lift | "We found no study showing that technique should change with height." |
| "Build may matter less than coaches say" | **Must fix.** Leaves out contrary evidence from our own search. In [59 male powerlifters](https://pubmed.ncbi.nlm.nih.gov/33414873/) longer reach for height went with a stronger deadlift for bodyweight, and a weaker bench | Limit it to squat lean, and add that study. It is about strength, not form |
| Thigh share "runs from about 8% below average to 9% above" | That is the middle 90% of men. The 1st to 99th percentile is about 12% either side | "for nine in ten men, runs from..." |
| "Shoulder width 5% narrower" | This is bone width. The male-figure table uses width with muscle, where the gap is 6.5% (men) and 5.4% (women) | Label it "Shoulder width, bone to bone" |
| Deadlift bar, 15% against 12% of height | Compares a short woman with a tall man, while the table above compares within each sex | Say so, or add short men (164 cm): 14% |
| "Leaning back 30 degrees left lat activity unchanged" | The study found no significant difference and blamed large variation between people | "made no clear difference to lat activity" |
| "Muscle use was the same" in 14 men and 14 women | No difference found is not proof of same, in a small study | "no other difference was found" |
| Front against behind the neck "was mixed" | True by phase, but the authors conclude front was greater overall | Add "front came out ahead overall" |
| "Leanest quarter by waist size" | Picking by waist makes the waist narrow by definition. The numbers match when waist is divided by height | "by waist for height", and note this limit |

The male waist change is reasonable: 16.1% now, against 16.3% in the leanest quarter.

## What I could not check

- Coaching pages (NSCA, ACE, ExRx, Stronger by Science) are blocked. A search extract confirms the NSCA Romanian end point and fixed knee bend. ExRx's rack pull height and the new coaching sources added in the last update are unconfirmed.
- Many studies were available only as abstracts. I did not confirm the "40 men" sample size for the pulldown grip study; a text search of the paper did not find it, so recheck it.
- Points 1, 2 and 9 (rack arm) were rendered in a scratch copy. Point 10 was calculated only. No project file other than this report was changed.

# Round 2

Rechecked only the points above, against the new pictures, pose data and text. The first-round table at the top is superseded by this one.

| Exercise | Verdict | What I saw |
|---|---|---|
| Romanian Deadlift | **PASS** | Knees settle at 22 degrees and hold. Red fades to orange near standing |
| Stiff-Leg Deadlift | **PASS** | Knees stay at 11 to 13 degrees, torso level, bar lower than the Romanian, plate meets the block. Now clearly a different lift |
| Good Morning | **PASS** | Knees hold at 22 degrees; women's check matches its source |
| Rack Pull | **PASS** | Rack arm meets the bar, bar sits just below the knee joint, knee text matches (56 degrees) |
| Sumo Deadlift | **PASS** | Travel figure, build note and rounding mistake fixed (see below) |
| Cable Pull-Through | **PASS** | Knees 28 degrees |
| Kettlebell Swing | **PASS** | Knee range matches the measured one |
| Hip Thrust | **PASS** | Head tilts forward at the top |
| Glute Bridge | **PASS** | Shoulders, hips and knees within 1 degree of a straight line; hands hold the bar |
| Cable Kickback | **PASS** | Unchanged |
| Hip Abduction Machine | **PASS** | Wording fixed |
| Back Extension | **PASS** | Wording fixed |

**Is the rounding source fair for sumo?** Yes, as coaching advice. The extract is addressed to people new to the deadlift and gives a general reason (a rigid spine passes force from legs and hips to the bar), which applies to either stance. It is not evidence measured in sumo. Two limits to record:
- Mark the source's scope: "general deadlift advice for beginners, not sumo-specific". Its `sample` field is missing.
- It is one tier 2 source, and our brief asks for two for a form rule. The same guide also accepts some rounding short of end range for strength athletes. The note as written makes no injury claim, so it does not overreach.

I read this only as a search extract; the page itself was not opened.

**body-differences.md: PASS.** Every flagged claim is corrected, and "40 men" is confirmed by the coordinator from the abstract. One wording slip: "Machine settings and plate height do." no longer has a verb to lean on. Change to "Machine settings and plate height do need to change."
