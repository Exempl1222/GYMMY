# GYMMY

Workout tracker in a single static page. No build, no server.

- **Workout**: start from a template or empty. Previous weights are prefilled, tick sets off, rest timer starts automatically (beep + vibrate), +/-15s, skip, or start a manual timer.
- **Templates**: build, reorder and edit (sets, reps, rest per exercise). Four starters included.
- **Calendar**: month view of workout days, week streak, workouts per week, tap a day for the details.
- **Exercises**: ~140 built in across 13 muscle groups, add your own, see personal best and history. Each one has an animated drawing of the move and a front/back map of the muscles it works (tap the name during a workout too).
- **Settings**: kg/lb, default rest, sound, JSON backup export/import.

Drawings and muscles live in `moves.js`: a pose per exercise on one mannequin, plus a line saying which muscles it works. `npm test` checks that every exercise has both, that hands and feet reach where they should, and that nothing goes through the floor.

Data lives in the browser (`localStorage`). Open `index.html`, or host the folder (e.g. GitHub Pages) and "Add to Home Screen" on your phone.

## Cloud sync and more than one person

See [worker/README.md](worker/README.md). Without it, data stays in the browser. Inside the Claude artifact, data saves to the viewer's Claude account instead.
