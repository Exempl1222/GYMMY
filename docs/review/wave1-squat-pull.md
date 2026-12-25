# Review: wave 1 squat and pull (11 lifts)

How I checked: read every note, looked at every phase (some re-rendered on the other figure), measured the joint angles in the pose solver, and read the PubMed abstracts for the cited trials (plus PMC text for three). ExRx, ACE and other coaching pages were blocked, so I only saw search extracts for some of them. Items marked "tested" were rendered on a scratch copy. No project files were changed.

| Lift | True | Matches | Safe | Muscles | Clear | Bodies | Verdict |
|---|---|---|---|---|---|---|---|
| Front Squat | pass | pass | pass | pass | fix | fix | **FIX** (small) |
| Goblet Squat | pass | fix | pass | pass | fix | fix | **FIX** |
| Leg Press | pass | fix | fix | pass | pass | pass | **FIX** |
| Hack Squat | pass | fix | pass | pass | fix | pass | **FIX** (small) |
| Leg Extension | pass | fix | pass | pass | pass | pass | **FIX** |
| Smith Machine Squat | pass | pass | pass | pass | pass | fix | **FIX** |
| Pull-Up | pass | fix | pass | pass | pass | pass | **FIX** |
| Chin-Up | fix | pass | pass | pass | fix | pass | **FIX** (small) |
| Close-Grip Lat Pulldown | fix | fix | fix | fix | pass | pass | **FIX** |
| Straight-Arm Pulldown | fix | fix | pass | pass | fix | pass | **FIX** |
| Dead Hang | pass | fix | pass | pass | fix | pass | **FIX** (small) |

None is a FAIL.

## Squat lean, compared

Torso lean from vertical, measured at each key pose:

| Lift | Top | Quarter | Half | Three quarters | Bottom |
|---|---|---|---|---|---|
| Back Squat | 10 | 24 | 36 | 44 | 44 |
| Smith | 8 | 20 | 31 | 37 | 37 |
| Front Squat | -1 | 12 | 22 | 27 | 26 |
| Goblet | -6 | 11 | 26 | 34 | 26 |

- **Bottom order is right:** back squat leans most, Smith a little less, front and goblet stay tallest. More lean in the back than front squat is [measured](https://pubmed.ncbi.nlm.nih.gov/25630691/). The exact degrees are the model's, not from a study.
- **Back Squat, Front Squat, Smith: keep.** Smith is 37 at the bottom, just over its note's "15 to 35".
- **Goblet is wrong between the ends.** It starts leaning back 6 degrees, tips to 34 (more than the front squat), then sits up again to 26. That looks like a wobble. The rule "keep the weight over mid-foot" suits a heavy bar. With a light dumbbell, it is the lifter plus weight that must balance.

## Must fix

1. **Leg Press, Set, order of steps (safety).** The picture is a 45 degree sled with legs nearly straight, but the text only says "brace, then release the safeties" and the notes say knees start at 90 degrees. On this machine you take the weight first. [ExRx](https://exrx.net/WeightExercises/Quadriceps/SL45LegPress) says extend, then release the lever.
   - `do`: "Feet flat, back and hips on the pad. Press the weight up, then release the safeties."
   - `setup`, last sentence: "Set the seat so your hips stay down when your knees bend to about 90 degrees."
   - `motion` Set: "legs nearly straight, knees soft" in place of "knees bent about 90 degrees or more".
2. **Leg Press, Bottom, drawing.** Hips are folded 138 degrees with thighs on the chest. Few people can do that without the lower back curling, which is the very mistake the notes warn about.
   - `legpress`: `t:-52` to `t:-60`, `pad([0,16],-52,...)` to `-60`, second pose `F:[18.5,34.5]` to `F:[22.2,38.2]`. In `rep.js` move the side view centre from 9 to about 5, or the head is cut off. Tested: hip 122, knee 94.
3. **Close-Grip Lat Pulldown, Pull and Squeeze, back view.** The hands are drawn over the back of the neck, so it reads as a behind-the-neck pull.
   - Draw forearms and hands behind the head and torso in this view, for the two lower poses.
4. **Goblet Squat, front view, all phases.** No weight is drawn. The figure just clasps its hands.
   - Add the dumbbell to the front view (`p2`), upright between the hands.
5. **Goblet Squat, side view, lean.** See above.
   - Use weight positions `[13.4, 9.9, 7.3, 6.1, 7]` for the five key poses in place of the straight line `x:[11.5,7]` (`squatB` needs to accept a list). Tested: lean 0, 9, 18, 24, 26.
6. **Pull-Up, Hang and end of Lower, side view.** Elbows are visibly bent about 45 degrees, while the text says "arms straight" and lists stopping short as a mistake.
   - `pullupSide`: first pose `s:[-.5,79.7]` to `[-.5,77.6]`, second `s:[-1,84.7]` to `[-1,82.6]`. Tested: arms look straight, feet clear the floor.
7. **Smith Machine Squat, `checks.women`.** "63 women grew outer thigh well with Smith squats" is wrong. [30 did Smith squats and 33 did leg extensions](https://pubmed.ncbi.nlm.nih.gov/41379528/).
   - "In a study of 63 women, the 30 who did Smith squats grew the outer thigh. 14 women took part in a trial against free squats. No separate technique found."
8. **Straight-Arm Pulldown, Sweep, evidence.** "Lats and triceps had the highest activity" misreads the [study](https://mdpi.com/2076-3417/12/21/11138). Those two were higher than in a barbell pullover, not the highest of all muscles.
   - "EMG: lats and triceps worked harder here than in a barbell pullover. Levels are estimates."

## Should fix

1. **Leg Extension, Set and Lower.** Knees are drawn at 82 degrees, but the notes ask for 90 to 100 and call a short bottom a mistake. `legext` first pose `L:[86,4]` to `L:[86,-10]`. Tested: 96 degrees. Also "knees fully bent" to "knees well bent".
2. **Straight-Arm Pulldown, back view.** No bar in the hands at any phase. Add a short bar across both hands.
3. **Straight-Arm Pulldown, Squeeze.** Arms stop well in front of the body, but the text says "by your sides". `U:[14,20]` to `U:[4,10]` (tested), and text: "Bar to your thighs, chest tall, pause."
4. **Dead Hang, Hang, front view.** The feet look as if they stand on the box, though the text says feet off. Hide the box in this view during Hang, or draw it lower and dimmer.
5. **Hack Squat, front view.** No machine is drawn, so it looks like a free squat with fists up. Add shoulder pads and the back pad. Also show a shoulder pad in the side view. Note says the sled is 30 to 45 degrees from vertical, the picture is 25: write "about 25 to 45".
6. **Close-Grip Lat Pulldown, evidence and Return.** The [handle study](https://pubmed.ncbi.nlm.nih.gov/43129335/) used a **wide** V handle, not a close one. Write "a wide V handle raised biceps; a close handle was not tested". The same study found mid-back work higher while lowering, so raise `upperback` in Return from 1 to 2.
7. **Chin-Up, grip.** Pull-Up and Chin-Up fists look the same. Put "Palms facing you" on the picture (and "Palms facing away" on Pull-Up).
8. **Chin-Up, missing disagreement.** Biceps were higher in chin-ups in [one EMG study](https://pubmed.ncbi.nlm.nih.gov/21068680/), but [a second](https://pubmed.ncbi.nlm.nih.gov/28011412/) found the grips similar and [a model](https://pubmed.ncbi.nlm.nih.gov/32715526/) favoured the overhand grip. Add this under "Grip and lats". Keep biceps at 3 as an estimate.
9. **Chin-Up, `bestSecondView`** says back, while `views.second` and the picture say front. Make both front.
10. **Front Squat, side view.** The plate hides the face, so it is hard to tell which way the lifter faces. Draw the plate smaller or see-through.
11. **Front Squat, `checks.women`.** The [training study](https://pmc.ncbi.nlm.nih.gov/articles/PMC11235860/) had 12 women front squatting and 12 back squatting. Growth was similar, but back squats gave more leg press strength. Say both.
12. **Goblet Squat, `checks.women`.** "Coach the same way" is our view. The [authors](https://pubmed.ncbi.nlm.nih.gov/34341315/) say sex differences should be considered in programmes. Write: "It did not test technique, so we keep the same cues."
13. **Smith, motion Lower.** "15 to 35 degrees" to "15 to 40 degrees", to match the picture.

## What holds up

- **Front Squat:** upright torso, high elbows and depth match the notes. Similar glute and outer thigh activity in 13 women is reported correctly.
- **Leg Press:** quads high and hamstrings low, more work going up, and 100 against 154 degrees of knee bend are all correct.
- **Hack Squat:** depth (111 degrees) and hip contact are fine. Lower trunk work than a back squat is correct, except the front abs on the way up.
- **Leg Extension:** the reclined seat, the bent part of the range and the knee ligament warning match the abstracts.
- **Smith:** feet about 5 units ahead of the bar is "slightly ahead", not the feet-far-forward fault. The mixed EMG results are described fairly.
- **Pull-Up and Chin-Up:** shoulder blade travel of 22 and 17 degrees, elbow travel of 93 and 100, and the grip width warnings are correct.
- **Dead Hang:** forearms peak in the hang, and the unstable shoulder warning is right.
- **Height notes:** nearly all say honestly that no study was found, and label the advice as geometry or coaching.

## Not checked

- ACE, The Conversation, Squat University and Stronger by Science pages, beyond what the records quote.
- That a search "found nothing". I did not repeat those searches.
- Fixes 3 and 4 in Must fix need new drawing work, so they are not tested.

## Round 2

Rechecked only what was flagged, from the new pictures, the notes and the joint angles in the pose solver.

| Lift | Verdict | Note |
|---|---|---|
| Front Squat | PASS | The plate still hides part of the face, but the arms and feet show which way the lifter faces |
| Goblet Squat | PASS | Lean now rises steadily: 0, 9, 18, 24, 26. Dumbbell shows in the front view |
| Leg Press | PASS | Weight is taken before the safeties are released. Bottom: hip 122, knee 94 |
| Hack Squat | PASS | Shoulder and back pads drawn, note says 25 to 45 degrees |
| Leg Extension | PASS | Start is 96 degrees of knee bend |
| Smith Machine Squat | PASS | 30 of 63 women now stated, lean range matches the picture |
| Pull-Up | PASS | Arms straight in the hang |
| Chin-Up | PASS | Palm direction in the setup text is enough. Conflicting biceps evidence added |
| Close-Grip Lat Pulldown | PASS | Hands hidden behind the body, handle study worded correctly |
| Straight-Arm Pulldown | **FIX** | See below |
| Dead Hang | PASS | Feet clearly clear of the box |

**Must fix: Straight-Arm Pulldown, Sweep and Squeeze, back view.** The new bar is drawn across the back of the hips, so it looks as if it is held behind the body. Draw it behind the figure, so only the ends and hands show: `p2:[['fbar',13,0]]` to `p2:[['fbar',13,0,'front']]`, the flag the deadlift already uses (tested). The start pose, with the bar above the head, is fine.

**Hot spots fading near standing:** sensible for squats. The legs work less as they straighten, and the bottom stays at full effort.
