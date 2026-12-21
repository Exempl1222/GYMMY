# GYMMY

Workout tracker in a single static page. No build, no server.

- **Workout**: start from a template or empty. Previous weights are prefilled, tick sets off, rest timer starts automatically (beep + vibrate), +/-15s, skip, or start a manual timer.
- **Templates**: build, reorder and edit (sets, reps, rest per exercise). Four starters included.
- **Calendar**: month view of workout days, week streak, workouts per week, tap a day for the details.
- **Exercises**: ~140 built in across 13 muscle groups, add your own, see personal best and history.
- **Settings**: kg/lb, default rest, sound, JSON backup export/import.

Data lives in the browser (`localStorage`). Open `index.html`, or host the folder (e.g. GitHub Pages) and "Add to Home Screen" on your phone.

## Cloud sync and more than one person

See [worker/README.md](worker/README.md). Without it, data stays in the browser. Inside the Claude artifact, data saves to the viewer's Claude account instead.
