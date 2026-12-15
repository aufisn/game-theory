# Game Theory Trainer

A small web app for learning game theory by playing: you against a rule-based AI, in ten classic games. Each game ends with a debrief (how you did, how the textbook and a typical player would have done, the turning point, the lesson and a real example) and a one-question lesson check.

- Two modes per game: **Play to win** (debrief at the end) or **Coach me** (hints while you play).
- Works offline and installs to your home screen (it is a PWA).
- Your history stays on your device. Nothing is sent anywhere, and there is no API key or running cost.

## Games

1. Prisoner's dilemma
2. Bargaining with a shrinking pie (Rubinstein)
3. Ultimatum game
4. Chicken
5. Dollar auction
6. Winner's curse
7. Stag hunt
8. Tragedy of the commons
9. Focal points
10. Hotelling (where to set up shop)

The full product spec is in [`docs/prd`](docs/prd).

## Running it

No build step. Serve the folder over HTTP, for example `python3 -m http.server`, and open it in a browser. GitHub Pages serves it from the repository root.

## Tests

```
npm test
```

The tests use Node's built-in test runner (Node 20 or later) and check each game against the acceptance tests in its PRD file.

After adding or changing app files, run `node tools-assets.mjs` so the offline cache lists them.
