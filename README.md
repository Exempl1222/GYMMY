# GYMMY

Workout tracker in a single static page. No build, no server.

- **Workout**: start from a template or empty. Previous weights are prefilled, tick sets off, rest timer starts automatically (beep, plus vibrate on Android; iPhone browsers cannot vibrate), +/-15s, skip, or start a manual timer.
- **Lock-screen alerts** (Settings): the sync server sends a notification when rest ends, so it works with the phone locked. Needs cloud sync, signal and, on iPhone, GYMMY on the Home Screen.
- **Templates**: build, reorder and edit (sets, reps, rest per exercise). Four starters included.
- **Cardio and assisted moves**: cardio sets log time plus what fits the machine (speed, incline, level, distance or effort), and start as one set with no rest timer. Assisted Pull-Up logs the assistance weight, and less is a better record.
- **Suggestions**: a bar on the Workout home and Exercises sends ideas to the sync database ([how to review them](worker/README.md)).
- **Calendar**: month view of workout days, week streak, workouts per week, tap a day for the details.
- **Exercises**: ~140 built in across 13 muscle groups, add your own, see personal best and history. Each one has an animated drawing of the move and a front/back map of the muscles it works (tap the name during a workout too).
- **Settings**: kg/lb, default rest, male or female figure in the guide, sound, JSON backup export/import.

26 lifts (squats, hinges, vertical pulls) have a full guide: two moving views, muscles lighting up through the rep, a grip picture, form notes with sources. The screen is `guide/view.js`; the words come from `docs/research` through `python3 tools/build_guide.py`. After changing the timer or alarm, run `node tools/check_timer.mjs`. Before changing any exercise, follow `.claude/skills/exercise-check`.

Drawings and muscles live in `moves.js`: a pose per exercise on one mannequin, plus a line saying which muscles it works. `npm test` checks that every exercise has both, that hands and feet reach where they should, and that nothing goes through the floor.

Data lives in the browser (`localStorage`). Open `index.html`, or host the folder (e.g. GitHub Pages) and "Add to Home Screen" on your phone.

## Cloud sync and more than one person

See [worker/README.md](worker/README.md). Without it, data stays in the browser. Inside the Claude artifact, data saves to the viewer's Claude account instead.
