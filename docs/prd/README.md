# The Game Theory: product requirements

Version 1.0 · 15 December 2026 · Owner: Salim

This folder holds the full product requirements for the Game Theory Trainer, a personal web app where one human plays sixteen classic two-player games against a rule-based AI opponent. The files are written so that Claude Code can read them from the repository and build the app phase by phase. Build prompts are not part of this folder; they will be written once the owner decides how to run the build.

## Files

| File | What it covers |
| --- | --- |
| `00-overview.md` | Goal, scope, decisions already made, glossary, and conventions used in every other file |
| `01-app-wide.md` | Everything shared by all games: screens, flow, modes, AI framework, scoring, randomness, saving and resuming, storage, offline use, installing on Android, screen sizes, settings, errors, testing |
| `games/01-prisoners-dilemma.md` | Repeated prisoner's dilemma |
| `games/02-rubinstein-bargaining.md` | Alternating-offers bargaining with a shrinking pie |
| `games/03-ultimatum.md` | Ultimatum game with a dictator round first |
| `games/04-chicken.md` | Chicken with a paid commitment move |
| `games/05-dollar-auction.md` | Dollar auction |
| `games/06-winners-curse.md` | Winner's curse ("acquire a company") |
| `games/07-stag-hunt.md` | Stag hunt |
| `games/08-commons.md` | Tragedy of the commons, two users |
| `games/09-focal-points.md` | Focal points (coordination puzzles) |
| `games/10-hotelling.md` | Hotelling's location game, with a pricing phase |
| `games/11-bridge-toll.md` | Bridge toll: the hold-up problem and signed deals |
| `games/12-oasis-auction.md` | Oasis auction: a common-value auction against a rival bidder |
| `games/13-trade-dont-split.md` | Trade, don't split: trading across issues |
| `games/14-design-the-contract.md` | Design the contract: screening with a menu of contracts |
| `games/15-penalty-kicks.md` | Penalty kicks: mixed strategies |
| `games/16-centipede.md` | Centipede: backward induction against trust |

## How to read the game files

Every game file uses the same sections, in this order:

1. Lesson
2. Parameters
3. Rules and turn structure
4. Payoffs
5. Inputs: valid and invalid
6. Ties, timeouts and edge cases
7. End conditions
8. AI personalities, with exact decision rules
9. Benchmarks for scoring
10. Coach mode content
11. Debrief content
12. Lesson check question
13. Acceptance tests

Where a game file and `01-app-wide.md` disagree, the game file wins for that game only.

## Source material

The game choices and the evidence behind the human-like AI come from two Claude Docs written for the owner: "Game theory: 20 games and a two-player app shortlist" and "Game theory trainer: app spec". Numbers marked **starting value** in these files are first guesses to tune during testing, not research results.
