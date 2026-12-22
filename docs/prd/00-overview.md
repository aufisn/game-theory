# 00 · Overview

## 1. Goal

The Game Theory Trainer teaches game theory by letting one person play fourteen classic two-player games against an AI, then explaining why each game went the way it did. After a few sessions the player should be able to predict how a textbook player, a typical person and they themselves would play each game, and name the lesson behind it.

## 2. User

One user: the owner. There are no accounts, no sign-in, no other players and no server. All data stays on the device that runs the app.

## 3. Decisions already made

These are fixed for version 1 and must not be reopened during the build.

| Topic | Decision |
| --- | --- |
| Players | Exactly two: the human and the AI |
| Games | The fourteen games in `games/` (ten from the first build, four added on 22 Dec at the owner's request), no more and no fewer |
| Modes | Two modes, "Play to win" and "Coach me", chosen on the setup screen before each game. The mode cannot be changed once a game starts. |
| AI | Rule-based decision functions written in code. No language model and no API key at runtime. No network calls of any kind while playing. |
| Language | English only in version 1. Text must be kept in one strings file so Arabic can be added later. |
| Examples | Debriefs use everyday or historical examples only. No examples from energy, oil, gas, mining, government or ministry work. |
| Hosting | Code in a public GitHub repository, served by GitHub Pages over HTTPS. The owner has confirmed a public repository is acceptable. |
| Install | Installable from Chrome as an Android app (a Progressive Web App) on a Samsung Galaxy Z Fold, and usable in any modern browser elsewhere |
| Offline | Fully playable offline after the first successful load |
| Storage | Browser local storage on the device, with export and import of a backup file |
| Money | No real money, purchases, ads or prizes |

## 4. Out of scope for version 1

- Arabic and right-to-left layout.
- Games that need a simulated crowd, such as guess two-thirds of the average.
- A designer mode where the player sets auction rules for AI bidders.
- Sound and music.
- Notifications.
- Any analytics, tracking or crash reporting that sends data off the device.
- Syncing between devices. Moving history between devices is done with export and import only.

## 5. Glossary

| Term | Meaning |
| --- | --- |
| Game | One complete play of one of the fourteen games, from setup to debrief |
| Round | One decision cycle inside a game. Some games call it a season, a deal, an offer or an auction; each game file says which. |
| Personality | One AI decision rule, such as tit-for-tat |
| Difficulty | Easy, Normal or Hard. Each level has its own kind of opponent: textbook, a well-known fixed strategy, or one that adapts to you. |
| Mode | Play to win, or Coach me |
| Seed | A 32-bit integer that fixes every random draw in a game, so a game can be resumed or replayed exactly |
| Benchmark | A reference score shown in the debrief: the best standard strategy against this opponent and the typical person's score |
| Rating | Your score as a percentage between the worst and the best standard strategy against this opponent, with a grade |
| Lesson check | One multiple-choice question shown after the debrief |
| Starting value | A number chosen as a first guess, to be tuned in testing |

## 6. Conventions used in every file

- Points are shown as **(you, AI)** in payoff tables.
- "Random" always means drawn from the game's seeded generator (see `01-app-wide.md`, section 6), never from `Math.random`.
- "With probability p" means: draw a uniform number u in [0, 1) from the seeded generator; the event happens if u < p.
- All ranges are inclusive unless a file says otherwise.
- Percentages in AI rules are probabilities, not shares, unless the text says share.
- Scores are stored as numbers with at most one decimal place. Rounding is half away from zero, to one decimal, applied only when a score is recorded, never in the middle of a calculation.
