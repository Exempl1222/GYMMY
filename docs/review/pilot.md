# Pilot review: Back Squat, Deadlift, Lat Pulldown

| Exercise | Verdict | Main reason |
|---|---|---|
| Back Squat | **FIX** | Bar sits over the heel, one instruction makes no sense |
| Deadlift | **FIX** | Bar passes through the knees, back view puts the bar behind the lifter |
| Lat Pulldown | **FIX** | Back view looks like a behind-the-neck pull, torso rocks |

The structure works: phases, hot spots and feel lines mostly agree, and the notes are short and readable. The faults are fixable in one round.

Positions below are in drawing units (a standing person is about 95 tall, so 1 unit is roughly 2 cm). I read them from the pose data in `moves.js` after spotting the faults in the screenshots. The foot runs from about -3 to 10, so mid-foot is about 4.

## All three exercises

**A1. Must fix. Setup and breathing never reach the user.** The brief has a setup line and a breath cue for each phase, but the prototype shows neither. The squat user never sees "not on your neck" or "set the safeties", and is told to take a big breath but never when to let it go. The safety line is folded inside "Common mistakes".
- Change: show the setup line above the first phase, a small breath cue on each phase (In / Hold / Out), and rename the fold "Mistakes and safety".
- Sure: high (screenshots and `prototype/index.html`).

**A2. Should fix. Breath holding has no caution (squat, deadlift).** Holding the breath under heavy load raises blood pressure a lot. A [small leg press study](https://pubmed.ncbi.nlm.nih.gov/7741618/) found much higher pressure with a full breath hold. A [review](https://pubmed.ncbi.nlm.nih.gov/23222073/) says a brief hold is hard to avoid with heavy loads and may help steady the spine, and that the health risk is unconfirmed.
- Change: add to both safety lines: "Hold your breath only briefly, and breathe again each rep. If you have high blood pressure or a heart condition, check with your doctor first."
- Sure: high on the pressure rise, medium on the size of the risk.

**A3. Should fix. Nothing says the colours are estimates.** The brief says most phase levels are reasoning, not measurement. The screen does not.
- Change: under "All muscles used" add: "Colours are our estimate of relative effort, not a measurement."
- Sure: high.

## Back Squat: FIX

1. **Must fix. All phases, side view: the bar is over the heel, not mid-foot.** It is at -3 standing and about 0 at the bottom, against a mid-foot of about 4. Loaded like that, a lifter would tip backwards. Coaching guides agree on a near-vertical path [over mid-foot](https://powerliftingtechnique.com/squat-bar-path/).
   - Change: move the hips forward and lean the torso slightly more, so the bar stays between 3 and 5 in every frame. Moving the feet back under the lifter does the same job.
   - Sure: high.
2. **Must fix. Lower, text: "Sit down between your hips and knees" makes no sense.**
   - Change: "Bend your hips and knees together and sit down between your knees, under control."
   - Sure: high.
3. **Should fix. All phases, side view: the hands are not on the bar.** They float about 6 to 9 units in front of it, and at the top the elbows point forward like a front squat. The front view is right.
   - Change: put the hand beside the bar at the shoulder, elbow pointing down and slightly back.
   - Sure: high on the mismatch, medium on exact elbow angle (I found no source for it in my searches).
4. **Should fix. Bottom: red lower back competes with the target.** It becomes a named top-three muscle while glutes, which the feel line mentions, drop out. The brief offers no measurement for level 3, and my search found mixed results on how hard the lower back works by phase.
   - Change: lower back 3 to 2 at Bottom, and list glutes third.
   - Sure: medium.
5. **Minor. Bottom and Drive up: thighs and inner thighs merge into one red block**, so the inner-thigh claim cannot be seen.
   - Change: in the front view move the inner-thigh patch to the inside edge of the thigh and leave a gap.
   - Sure: high.
6. **Minor. Drive up: "hardest just above the bottom" is a little low.** The usual sticking point is [above parallel](https://www.strongerbyscience.com/the-sticking-point-in-the-squat-what-causes-it-and-what-to-do-about-it/).
   - Change: "Squeeze in thighs and glutes, hardest a little way up."
   - Sure: medium.

Good: depth reaches parallel, feet stay flat, knees track out, hips and chest rise together.

## Deadlift: FIX

1. **Must fix. Push off the floor and Lower, side view: the bar passes through the knees.** When the bar reaches knee height it is at about 5, but the knee is at about 8 with the shin still tipped forward 20 degrees. In real life the knees must move back out of the way. The picture teaches bar-into-knees, and contradicts "bend knees once past the bar" on the way down.
   - Change: add a key pose with the bar at the knee: shin nearly vertical, hips back and high, torso angle about the same as the start. A pose that fits the figure is hip (-14, 41), torso 63 degrees, knee near 3. End "Push off the floor" there and use the same pose in reverse for "Lower".
   - Sure: high.
2. **Must fix. All phases, back view: the bar is drawn over the back of the legs and buttocks.** It looks as if the lifter holds the bar behind them.
   - Change: draw the bar behind the legs and body in this view, so only the ends and the hands show.
   - Sure: high.
3. **Must fix. Lower, text: "then bend knees past the bar" can be read as pushing the knees forward over the bar.** The order itself is right: hips back, then bend once the bar is [past the knees](https://stronglifts.com/deadlift/).
   - Change: "Breathe in and brace. Push your hips back first. Once the bar is below your knees, bend them."
   - Sure: high.
4. **Should fix. Push, Past the knees, Lock out: red forearms outshine the target.** At Lock out, "Forearms" is the second named muscle. Grip matters, but it is not what the lifter should chase.
   - Change: forearms 3 to 2 in these phases, and keep them out of the top three. At Push the third muscle becomes glutes.
   - Sure: medium-high (a teaching choice; grip can truly be the limit on heavy sets).
5. **Should fix. Set up: feel line and hot spots disagree.** The text says hamstring tension, but hamstrings are pale and abs take the third label. Thighs are missing, though they help take up the slack.
   - Change: hamstrings 1 to 2 and listed third, add quads at 1.
   - Sure: medium (reasoning).
6. **Should fix. Set up: jargon.** "Pull the slack out" and "wedged" mean nothing to a newer lifter.
   - Change: do: "Breathe in, brace, and pull gently until the bar feels tight, before it leaves the floor." Feel: "Tension in your back, lats and hamstrings."
   - Sure: high.
7. **Minor. Past the knees: "shoulders back" invites the lean-back** that the next phase warns against.
   - Change: "Push your hips forward to meet the bar, chest up."
   - Sure: medium.
8. **Minor. Set up, side view: hips look low, close to a squat.** They are only about 4 units above the knee. The figure's short arms cause part of this.
   - Change: raise the hips 2 to 3 units if the hands still reach the bar.
   - Sure: medium.

Good: bar starts over mid-foot, shoulders just ahead of it, no lean back at the top. Quads and lower back early is consistent with the [EMG review](https://pubmed.ncbi.nlm.nih.gov/32107499/); the switch to glutes and hamstrings later is reasoning.

## Lat Pulldown: FIX

1. **Must fix. Pull, Squeeze and Return, back view: the bar is drawn across the back of the head and neck.** This shows the exact fault the guide warns about, pulling behind the neck, and it is the main view. The authors of an [EMG comparison](https://pubmed.ncbi.nlm.nih.gov/19855327/) say that version should be avoided.
   - Change: draw the bar behind the head and body in this view, with only the ends and hands visible.
   - Sure: high.
2. **Must fix. Pull and Return, side view: the torso rocks from 4 to 18 degrees of lean.** The brief says to hold the lean still and lists swinging as a mistake.
   - Change: hold about 12 to 15 degrees in every phase and move only the arms.
   - Sure: high. [ACE](https://www.acefitness.org/resources/everyone/exercise-library/158/seated-lat-pulldown/) allows a slight lean of up to 30 degrees.
3. **Should fix. Pull and Squeeze: the "Traps" spot sits at the neck, which is the upper traps.** In a pulldown the middle and lower traps do the work. A glow by the neck next to "shoulders down" suggests shrugging.
   - Change: for this lift move the patch between and below the shoulder blades and label it "Mid and lower traps", or drop it and let "Upper back" cover it.
   - Sure: high on the position, medium-high on the muscle.
4. **Should fix. Reach: the note asks for two opposite things.** "Arms long" with a long stretch, then "draw shoulder blades down", which shortens it. The picture shows no shoulder movement. ACE starts the pull by lowering the shoulder blades.
   - Change: Reach: "Arms long overhead, ribs down. Let your shoulders rise slightly." Pull: "Pull your shoulder blades down, then drive your elbows down and bring the bar to your upper chest."
   - Sure: medium-high.
5. **Should fix. Reach: "Forearms" is the first named muscle and brighter than the lats.**
   - Change: forearms 2 to 1, so lats lead.
   - Sure: medium.
6. **Should fix. Squeeze: the two views stop at different heights.** The bar ends at 55 in the back view (about the chin) and 49 in the side view (upper chest).
   - Change: lower the back view to match: hands at 49, elbows at about 37.
   - Sure: high.
7. **Minor. Reach, side view: elbows are bent about 30 degrees** while the note says arms long.
   - Change: raise the hands, or lower the seat, until the arms are nearly straight.
   - Sure: high.
8. **Minor. Pull and Squeeze: the lat patches are narrow strips near the spine**, but the feel line says "under armpits and down your sides".
   - Change: move them outwards and widen them at the top.
   - Sure: medium-high.

Good: overhand grip width, front-of-body path in the side view, elbow path, and a controlled return.

## Verified / not verified

I had search summaries, not full papers. "Verified" means the summary supports the claim.

**Verified**
- Full squats grew glutes and inner thighs more than half squats, and hamstrings did not grow ([Kubo 2019](https://link.springer.com/doi/10.1007/s00421-019-04181-y)). It was a small study: 17 men.
- Deadlift EMG is higher in the lower back and quads than in glutes and hamstrings, across the whole lift and mixed variations.
- Hips-first lowering in the deadlift. Support came from StrongLifts and others. The ACE page the brief cites did not come up in my search.
- Pulldown: lower the shoulder blades first, stop when the elbows start moving backwards, lean no more than 30 degrees (ACE).
- Pulldown grip width: little overall difference, with wide above narrow for lats only on the [return](https://www.pubmed.gov/24662157/).

**Not verified**
- Any exact 1 to 3 level by phase. These are estimates.
- The brief's claim that upper traps and calves work harder near deadlift lockout (Escamilla 2002). The [abstract summary](https://pubmed.ncbi.nlm.nih.gov/11932579/) did not show it. Read the paper or drop the claim.
- That behind-the-neck pulldowns cause injury. The shoulder risk is mostly reasoning, so the guide's softer wording is right.
- The squat brief cites an ACE **bodyweight** squat page for barbell points. Replace it with a barbell source.
- Claims I did not re-check: deep squats and knee health, knees past toes, spine rounding and injury, and grip direction.
- The moving animation. I saw stills at two moments per phase, plus the pose data.

# Round 2

| Exercise | Verdict | What is left |
|---|---|---|
| Back Squat | **FIX (small)** | One pose: "Stand tall" now shows bent knees |
| Deadlift | **FIX (small)** | Two wording points: flat back, and a breath before lowering |
| Lat Pulldown | **PASS** | Nothing that blocks |

Checked from the new stills, the updated brief and the pose data. No new web research.

## Round 1 findings, re-checked

| Finding | Result |
|---|---|
| A1 Setup, breathing and safety not shown | Fixed |
| A2 Breath-holding caution | Fixed (both lifts) |
| A3 "Colours are our estimate" | Fixed (inside "All muscles used") |
| Squat 1: bar over the heel | Fixed: bar stays at 3.6 to 4.3, mid-foot is about 4. The standing pose got worse, see below |
| Squat 2: "between your hips and knees" | Fixed |
| Squat 3: hands off the bar | Fixed |
| Squat 4: lower back too red at Bottom | Fixed, glutes now listed |
| Deadlift 1: bar through the knees | Fixed: at knee height the shin is nearly vertical and the bar is just ahead of the knee joint |
| Deadlift 2: bar drawn behind the lifter | Fixed |
| Deadlift 3: lowering text | Order fixed. The "breathe in and brace" part was left out, see below |
| Deadlift 4: forearms outshine the target | Fixed |
| Deadlift 5: hamstrings and thighs at the start | Mostly fixed. Levels are right, but abs still take the third label |
| Deadlift 6: jargon | Fixed |
| Pulldown 1: bar across the back of the neck | Fixed |
| Pulldown 2: torso rocks | Fixed, lean held at 13 degrees |
| Pulldown 3: upper traps glow | Fixed by removing it |
| Pulldown 4: Reach asks for two opposite things | Fixed, and the shoulders now rise slightly in the back view |
| Pulldown 5: forearms ahead of lats | Fixed |
| Pulldown 6: views stop at different heights | Fixed, both at 49 |

The minor points were also handled, except that the pulldown lat patches are only slightly wider. That is acceptable.

## Still to fix

1. **Deadlift, new: "flat back" has gone from the main screen.** Shortening the setup and feel lines removed it. The only mention left is "Back rounds as you pull", inside the fold. It is the most important cue for a general lifter.
   - Change: setup: "Bar over mid-foot, feet hip width, hands just outside your legs, back flat." Push feel: "Thighs squeeze hard, back stays firm and flat."
   - Sure: high.
2. **Deadlift: the breathing order does not work.** Lock out says "Out", then Lower says "Hold", so the user is told to lower a heavy bar with no air in. This was already in the brief and is now visible on screen.
   - Change: Lock out label "Out, then in". If the label must stay one word, start Lower with "Breathe in, brace, hips back first."
   - Sure: high.
3. **Back Squat, new: Brace says "Stand tall" but the knees are clearly bent.** The bar fix pushed the hips forward and left the legs short of straight.
   - Change: top pose hip (4, 48.75), torso 8 degrees. I tested this in the pose solver: the knee bend falls from about 19 to about 7 degrees, and the bar stays near mid-foot at about 3.
   - Sure: high.

## Optional

- Squat, Drive up: "Out" shows from the first moment, but the brief says to breathe out past the hardest point. "Out near the top" would match.
- Deadlift, Brace: list hamstrings before abs so the labels match the feel line.
- Deadlift, Lock out: the unconfirmed Escamilla claim is still in the brief's evidence note. It is not shown to users. Confirm it or remove it.

# Round 3

| Exercise | Verdict | What is left |
|---|---|---|
| Back Squat | **PASS** | Inner-thigh patch is thin (should fix) |
| Deadlift | **PASS** | Lower back patch is too small (should fix) |
| Lat Pulldown | **FIX (one key pose)** | The blades do not move first, as the note says |

I checked the new stills, the close-up, the text and the pose data. No new web research. All three round 2 fixes landed: the flat back cue is back, the breath comes before lowering, and the squat now stands tall.

## The owner's question: should the torso move in a pulldown?

**The lead's answer is right: set a small lean and keep it. But "the torso is still" is too simple.** Four things can move:

| Part | Should it move? | Our drawing |
|---|---|---|
| Hips and overall lean | No. Set it once. Rocking uses momentum | Right: 20 degrees throughout, inside ACE's limit of 30 |
| Shoulder blades | Yes. Up at the top, down and together at the bottom | Right range, wrong order (see 1 below) |
| Chest | A little. It lifts as the blades pull back | Right, and subtle |
| Arms | Yes. Nearly straight to bar at upper chest | Right, full range in both views |

- **How strong the evidence is:** the lean limit and "blades first" are supported by ACE. "No swinging" is in the brief, from ACE and NASM. The chest lift is coaching judgement: none of the source text I have seen measures it or says how much.
- **Where I would push back:** a few degrees of drift on a hard set is normal, not a fault. Some coaches also sit more upright for the stretch, then lean back slightly as the pull starts. That is my general knowledge, not checked. A held lean is still the better thing to teach, because it is simpler and harder to turn into swinging.

## Lat Pulldown: FIX

1. **Must fix. Pull and Return: the blades and arms move together.** The notes say "blades down first" and "shoulders rise last". In the pose data, by the time the blades are 30% of the way down, the elbows have already bent from 167 to about 102 degrees. The picture teaches the listed mistake, "curling with your arms first".
   - Change: add a middle key pose to both views, with the blades fully down and the arms still nearly straight. Side view: same lean, blades (-1.6, -1.5), hand about (3.4, 73.5). Back view: shoulders at the lowered setting, hands also at about 73.5, elbows at about 61.
   - Pull then runs top, middle, bottom. Return runs bottom, middle, top. Give the first step about a quarter of the Pull time.
   - Sure: high.
2. **Should fix. Mistakes: "move only the arms" now contradicts the drawing and the notes.**
   - Change: "Keep the same lean. Move your arms and shoulder blades, not your hips."
   - Sure: high.
3. **Should fix. Squeeze: "Lift your chest to meet the bar" could make people arch the lower back or lean further.**
   - Change: "Bar to your upper chest. Chest up, same lean, pause."
   - Sure: medium.
4. **Minor. Squeeze: the "Rear shoulders" label runs past the right margin on the phone layout.** Let it wrap or use a smaller gap.
   - Sure: high.

## Deadlift: PASS

Full range is shown: floor, knee, lockout, and back the same way. The bar clears the knees, and the back view no longer blends into one mass. Glutes, hamstrings and lower back are now separate shapes.

- **Should fix. The lower back patch is too small.** It is a red, named muscle in two phases but is the smallest shape on the body. When the figure bends over it shrinks to two small dots.
  - Change: draw it as two columns either side of the spine, from just above the hips to about halfway up the back, and slightly wider. That is also closer to the real muscle.
  - Sure: high.
- **Minor. Brace, back view: the lats show only as small pieces beside the arms.** The side view shows them clearly, so nothing is lost.
- **Optional. Side view: the upper back looks slightly humped when bent over**, next to a "back flat" note. Flattening that outline a little would help.
  - Sure: medium-low (partly the arm and shoulder shape).

## Back Squat: PASS

Full range is shown: standing tall to thighs parallel. The brief sets parallel as the minimum, so going deeper is optional.

- **Should fix. Inner thighs are named in three phases but show only as thin slivers in the front view**, and not at all from the side.
  - Change: make the front patch about twice as wide.
  - Sure: high.
- **Minor. The knees travel forward, then slide back about 3 units (roughly 6 cm) near the bottom.** Real knees mostly stay forward once they get there.
  - Change: add a halfway pose with the knee no further forward than at the bottom.
  - Sure: medium.

## Muscle patches overall

- **Placement:** good. Lats run from armpit to waist, upper back sits between the blades, rear shoulders, glutes, hamstrings, quads and obliques are where they should be. The lower back is the one to redraw.
- **Telling them apart:** good. The dark outlines work, even with neighbours in the same red.
- **Always visible in at least one view:** yes, for every named muscle in every phase. Some depend on one view: biceps and squat glutes need the side, inner thighs need the front, and pulldown upper back needs the back at Squeeze.
- **Minor: "low" and "medium" are now almost the same amber**, because level 1 is drawn brighter than its value. At Reach the lats look as if they are working hard. Make level 1 clearly paler.

# Round 4

| Item | Verdict |
|---|---|
| "Same technique for women" | **Holds, with one gap:** a pelvic floor note is missing |
| Lat Pulldown key pose | **PASS** |
| Female figure | **FIX (small):** waist too narrow |
| Build lines | **FIX (small):** plate height line is incomplete |

I ran five searches and read summaries only. Two attempts to open full papers were blocked by the network.

## Does the movement logic hold for women?

**Yes. I found nothing that supports a different cue, range, stance, grip or set of hot spots.** That is mostly thin evidence, not proof that no difference exists.

| Lift | What I found | Changes our guide? |
|---|---|---|
| Squat | In [single-leg squats](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7658215/), women kept a more upright trunk and their knees bowed out less. That is a different exercise | No. "Knees out" already covers it. It also points the opposite way on lean to the study in the working answer, so lean by sex is unsettled |
| Deadlift | A small study (14 men, 10 women, 70% of max) found men's lower backs changed shape more between standing and the start | No. The flat back cue suits both |
| Pulldown | A small study (8 men, 11 women) found women did fewer reps. I saw no muscle results by sex | No. That is about load, not form |

### Must fix: add a pelvic floor note
- **Why:** leaking urine while lifting is common and we say nothing. In a [pilot study of women powerlifters](https://pubmed.ncbi.nlm.nih.gov/30666426/), 37% reported it in training, competition or maximal lifts. A [2025 review](https://pubmed.ncbi.nlm.nih.gov/39918585/) found 41 to 49% prevalence in powerlifters, with no agreement that lifting causes it. These are competitive lifters, so do not quote the numbers to users.
- **Change:** add to squat and deadlift safety, for everyone: "If you leak urine or feel heaviness low in your pelvis, lighten the load, try breathing out as you lift, and see a pelvic floor physio."
- **Sure:** high that it is common and worth a note. Medium on breathing out: lifters report using breathing strategies, but I found no trial showing it works.

### Should fix: the working answer overstates two gaps
In `docs/research/body-differences.md`:
- "No direct male and female comparison of the lift found" (deadlift) is wrong. Besides the study above, there is [one on strength and muscle co-activation after ten weeks of deadlift training](https://pubmed.ncbi.nlm.nih.gov/25198235/). I could not read its results.
- "No sex comparison found" (pulldown) should say "none on technique or muscle use".
- For pregnancy, add the [survey of 679 women who lifted heavy](https://pubmed.ncbi.nlm.nih.gov/36331580/). Outcomes were similar whether or not they used breath holding. It is self-reported.

## Safety line
- "If you are pregnant ... check with your doctor first" is fair and not patronising. It sits beside heart conditions and blood pressure.
- **Should fix:** add recent birth: "If you are pregnant, have recently given birth, or have high blood pressure or a heart condition, check with your doctor first."

## Build lines
Tying these to build and not to sex is the right call. The tone is fine.

1. **Must fix. Deadlift, plate height.** "Standard plates put the bar at one height for everyone" is only true of full-size plates. Anyone starting light may use small plates, which put the bar lower and make a flat back harder.
   - Change: "Small plates put the bar lower. If you cannot reach it with a flat back, raise it on blocks or a rack, to about mid-shin or a little higher."
   - Sure: high (simple geometry).
2. **Should fix. Squat, long thighs.** "Keep the bar over mid-foot, not your torso upright" is hard to read.
   - Change: "Long thighs for your height: expect to lean forward more. That is fine if your back stays flat and the bar stays over mid-foot."
   - I re-worked the lean table and got about the same numbers: 36, 42 and 47 degrees.
3. **Minor. Squat, knees.** Delete "This goes for any body". It hints at a comparison nobody made.
4. **Minor. Deadlift, sumo or trap bar.** The source covers only long torsos and sumo. Mark short arms and the trap bar as coaching judgement.
5. **Minor. Pulldown, feet.** Say "Lower the pad or seat first if it adjusts" before suggesting a step.

## Female figure
- **Good:** strong, clothed-neutral and not sexualised. It has the same poses, effort and colours as the male figure. Every muscle patch is in the right place and still easy to tell apart.
- **Should fix: the waist is too narrow for "average".** In the shape data the waist is about 60% of hip width, against 74% for the male figure. That is a stylised hourglass, and the file calls it an average shape.
  - Change: waist scale from 0.86 to about 0.95, hips from 1.07 to about 1.04. That gives about 68%.
  - Sure: high on the numbers, medium on the exact target. I did not check body survey data.
- **Minor:** the female figure uses the same grip width as the male, although we tell people to set the grip from their own shoulders. Bring the hands in slightly on the pulldown.
- **Minor:** the bun is the main marker of sex. It is clear at small size, but a stereotype. The owner may prefer a neutral short style.

## Lat Pulldown key pose: PASS
- The blades now drop fully while the arms stay nearly straight, then the elbows bend. Return runs the same path backwards, so the shoulders rise last.
- The lean stays at 20 degrees throughout, and both views match.
- The other round 3 pulldown fixes are in too: the mistake wording, the Squeeze wording, the label fit and a paler "low" colour. The lower back and inner-thigh patches are also larger now.

**Links missing on purpose:** the small deadlift study (14 men, 10 women) and the small pulldown study (8 men, 11 women) came from search summaries that did not say which page each came from. Find the exact page before citing either one.

# Round 5

Checked: the claims in `docs/research/body-differences.md` against the saved papers, the body survey numbers, the new safety and build lines, and the measured female figure.

| Item | Verdict |
|---|---|
| Studies table | **FIX:** one claim is false, two are worded wrongly, one finding is missing |
| Body survey ratios | **PASS** on arithmetic, **FIX** on what "thigh length" means |
| "Same cues for women" | **Holds** |
| Inner thighs at level 3 | **Right call** |
| Safety line (belt, stop early) | **Supported. FIX the wording** |
| Female figure | **PASS** |

## Must fix

1. **"No study of pulldown technique or muscle use that reported women separately" is false.** There are at least two, and one is already source s5 in our own pulldown guide.
   - [Snyder and Leech 2009](https://pubmed.ncbi.nlm.nih.gov/19826307/): "Eight women with little or no background in strength training were asked to perform lat pull-down exercise". After coaching, lat activity rose (p = 0.005). Biceps activity did not change. The load was light, 30% of max.
   - [Arlotta 2011](https://pubmed.ncbi.nlm.nih.gov/21144767/), 18 people: "the data were analyzed separately for each sex". In women the pulldown worked the lower trapezius less than a prone row did. These were held positions, not full reps.
   - Change the text to: "Two small studies report women separately. In eight untrained women, coaching raised lat activity at a light load but did not lower biceps activity. We found no study comparing women's and men's pulldown form." Also drop "rests on men, mixed groups and general anatomy".
   - Effect on the guide: none on the cues. The "blades first" cue now has some support from women.
   - Sure: high. I read the abstracts only.

2. **"Long thighs ... (more common in women)" depends on which knee landmark you pick.** The 3.6% and 80% figures are correct sums, but they measure from the hip bone to the middle of the kneecap. Measured to the bony outside of the knee, which is closer to where the knee bends, there is no difference.

   | Thigh length divided by height | Women / men | Women above the men's average |
   |---|---|---|
   | Hip bone to mid-kneecap (used in the doc) | 1.036 | 80% |
   | Hip bone to top of shin bone | 1.016 | 64% |
   | Hip bone to outer knee bone | **1.000** | **50%** |
   | Back of buttock to front of knee, sitting | 1.031 | 79% |

   - The sitting measure includes buttock and knee soft tissue, so it does not settle it.
   - Change in `pilot.json`: remove "(more common in women)" and remove ANSUR II from that line's basis. Keep the rest of the line.
   - Change in the doc: replace the "Correction" bullet with "Thigh length for height is 0 to 4% longer in women, depending on where the knee is measured. We treat it as no clear difference." Drop the "adds about 2 degrees" claim. Label the 1.04 row "to mid-kneecap".
   - Women did lean more in the squat study, but its authors suggest hip strength as the reason, not thigh length.
   - Sure: high on the numbers, medium-high that the outer knee bone is the better landmark.

3. **The safety line can be read as "drop the belt and carry on".** Taking a belt off at the same heavy weight is a poor idea.
   - Change the last sentence, squat and deadlift, to: "If you leak urine or feel heaviness low in your pelvis, lighten the load, end your sets earlier, and see a pelvic floor physio. If you wear a belt, try lighter sets without it."
   - Sure: high that the wording needs the lighter load attached.

## Is the new advice supported?

- **Stop earlier: yes, by what women reported.** In the [survey of 480](https://pmc.ncbi.nlm.nih.gov/articles/PMC8651931/), of those who leaked in high-rep sets, 79% said only when the sets were heavy and 64.5% said it was worse at the end of the set.
- **Try without a belt: weakly.** In the [survey of 1,072](https://pmc.ncbi.nlm.nih.gov/articles/PMC12976749/), odds of leaking were 3.4 times higher with a belt in squats and 2.1 times in deadlifts. Leaking also rose with heavier maxes, and belt users may simply lift more. The paper says its design "allows for correlation but not causation". Nobody has tested removing the belt. "Try" is the right strength.
- **See a physio: yes.** [The heavy session study](https://pmc.ncbi.nlm.nih.gov/articles/PMC11805478/) says women with symptoms "should be referred" to a pelvic floor specialist.
- **Dropping "breathe out as you lift": fine.** I know of no trial either.
- **Sumo build line: supported** (1.64 times the odds, same survey). It is correctly worded as one survey.

## Should fix in the doc

4. **Missing finding: knees drift in more in women.** [This squat study](https://pmc.ncbi.nlm.nih.gov/articles/PMC10170533/) (12 men, 11 women) is in the folder but not in the doc: "males showed less MKD ... compared to females in each testing condition". MKD means knees moving inward. Weaker women drifted more. It also cites one study that found the reverse.
   - Add a squat row, and change "Two things do differ" to "Three things".
   - No new cue: "knees out" and the build line already cover it. Do not suggest a band round the knees as a fix, because stiffer bands made drift worse.
   - Sure: high.
5. **Gundersen 2025 is misread.** The doc says conventional and sumo "load the hips most near lockout". The abstract compares lifts, not points in the lift: "conventional and sumo techniques resulted in larger hip NJMs near the lockout" than the hex bar.
   - Change to: "Near lockout, conventional and sumo loaded the hips more than the hex bar. The hex bar loaded the knees more."
6. **Load comparison 2025: wrong body part and load.** It was the "lower thoracic" spine, so say "middle of the back", not "upper back". The top load was a 3-rep max, in 12 women.
7. **67% needs context.** The authors call it "the highest observed prevalence in the literature to date" and say recruiting through social media may have inflated it. Add: "Other surveys found 23% to 59% in training."
8. **"Barely changed organ support" leaves out half the result.** The [study of 37 mothers](https://pmc.ncbi.nlm.nih.gov/articles/PMC13844739/) also found lifting "appears to modify some aspects of muscle function", including a weaker pelvic floor lift straight after. It left out anyone with a bulge feeling and anyone under 6 months after birth. Say both. This supports our "recently given birth" line.
9. **Pregnancy study:** say "sets of 10 at up to 90% of a 10-rep max", not just "heavy". It does not cover single maximal lifts.

## Claims that hold

- Squat lean: "Trunk lean angle in women was significantly higher across all repetition ranges at Vmax1 and Vmin", with no significant overall sex difference at the knee or ankle. Bar position was not controlled, and this was the last rep before failure.
- Squat and deadlift spine studies: directions, group sizes and "men lost more curve at the start" are right. In the squat, only the men lost lower-back curve at the start.
- Front and back squat growth, straps, cycle phase and the bench warning for later waves all match their sources.

## Inner thighs at level 3: right call

- Goodman lists the adductors among muscles producing "the largest downward acceleration". That says which way a muscle pushes the body's centre, not how hard it works or whether it grows.
- The same list includes hamstrings, and the study only went to parallel. So it does not cancel the growth study in men.
- Change "not settled for women" to: "The model shows direction of push, not effort. No growth study of women's inner thighs found."
- Small gap: calves are level 1 in Lower and Drive up but missing at Bottom. Add calves level 1, holding. The model puts the soleus among the top three for pushing up, so it should not vanish there.
- Sure: medium-high on inner thighs, medium on calves.
- A [companion paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC11305552/) found higher readings in women for the soleus and some front thigh muscles in some sets. That is not enough to change a hot spot by sex.

## Body survey recount

1,986 women and 4,082 men, each measure divided by height, then averaged.

| Measure | Doc | My recount |
|---|---|---|
| Shoulder width | 0.95 | 0.948 (bone), 0.951 (with muscle) |
| Hip width | 1.10 | 1.104 |
| Waist width | 0.99 | 0.991 |
| Upper arm | 0.92 | 0.920 |
| Thigh size | 1.06 | 1.063 |
| Calf size | 1.03 | 1.026 |
| Thigh length | 1.04 | 1.036 to mid-kneecap, 1.000 to outer knee bone |

## Female figure: PASS

- The waist now looks natural, the poses and colours match the male figure, and every patch is clear.
- **Minor:** the survey gives waist width as 85% of hip width in women and 94% in men. Our figures are about 67% and 74%. The gap between the two bodies is right, but both are slimmer than real people. In the doc, write "The female figure uses these ratios relative to the male figure", not "uses these widths".

## Verified / not verified

- **Verified in the saved text:** the ten cited full papers, for the claims above. I also checked four saved papers the doc does not cite. The 8-person squat study is too small to use, and I only skimmed the menstrual cycle squat study.
- **Abstract only:** Goodman, Gundersen 2025, Trahey, the pregnancy lab study, the cycle review, Snyder, Arlotta.
- **Recomputed:** every body survey ratio, plus three other ways of measuring the thigh.
- **Searches:** three for women's pulldown and pull-up studies. More may exist, so avoid "no study" wording.
- **Not verified:** whether removing a belt reduces leaking, and how many of Arlotta's 18 people were women.
