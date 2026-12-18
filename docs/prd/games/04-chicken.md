# Game 4 · Chicken (with a commitment move)

`id: chicken` · `rulesVersion: 1`

## 1. Lesson

In chicken, each side wants the other to back down, and a crash is the worst outcome for both. A player who visibly ties their own hands (commits) can force the other to swerve. If both commit, they crash. The textbook answer without commitment is to go straight only rarely.

## 2. Parameters

| Parameter | Value |
| --- | --- |
| Rounds | 8, shown |
| Commit cost | 0.5 points, paid by each player who commits (constant `COMMIT_COST`) |
| Textbook chance of going straight | 10%, from the mixed equilibrium of the payoffs below |

## 3. Rules and turn structure

Each round has two phases.

1. **Commit phase (simultaneous):** each player chooses Commit or Don't commit. Both choices are then revealed. A player who commits is locked into Straight for this round and pays 0.5 points.
2. **Choice phase:**
   - If both committed, there is no choice phase: both go straight and crash.
   - If exactly one committed, only the other player chooses Swerve or Straight, knowing the commitment.
   - If neither committed, both choose Swerve or Straight at the same time.
3. Payoffs are applied, then commit costs are subtracted.

## 4. Payoffs

Before commit costs, (you, AI):

| | AI swerves | AI goes straight |
| --- | --- | --- |
| You swerve | 0, 0 | −1, 1 |
| You go straight | 1, −1 | −10, −10 |

Then subtract 0.5 from each player who committed that round. Example: you commit, the AI swerves: you 1 − 0.5 = 0.5, the AI −1. Both commit: −10.5 each.

Score: sum over 8 rounds. Outcome against the AI: compare totals.

### 4.1 Why the commit cost is 0.5

The app spec had a commit cost of 1, which made committing and winning net 0, only 0.1 better per round than the textbook mixed strategy (expected −0.1). The owner chose 0.5 on 15 December 2026, so committing and winning nets +0.5 and the value of commitment shows clearly. The cost is one constant, `COMMIT_COST`.

## 5. Inputs

| Decision | Valid |
| --- | --- |
| Commit phase | Commit or Don't commit |
| Choice phase | Swerve or Straight (shown only when you have a choice) |

No other input exists.

## 6. Ties, timeouts and edge cases

- Timeout in the commit phase: Don't commit. Timeout in the choice phase: Swerve.
- If you committed and the AI did not, you skip the choice phase and see the AI's choice after its decision.
- Reload: saved after the commit phase (both commitments stored and visible) and after the round resolves. A reload during the choice phase restores the revealed commitments and asks for the choice again.
- Quit: saved as abandoned.

## 7. End conditions

The game ends after round 8.

## 8. AI personalities

"Free choice" means a choice phase where neither player committed.

| Personality | Category | Commit phase | If you committed and it did not | Free choice |
| --- | --- | --- | --- | --- |
| Textbook | Textbook | Never commits | Swerve | Straight with probability 0.10 |
| Typical driver | Human-like | Commit with probability 0.20 | Swerve with probability 0.85 | Straight with probability 0.35 |
| Bully | Named | Commit in odd rounds | Swerve | Straight |
| Turn-taker | Named | Never commits | Swerve | Straight in odd rounds, swerve in even rounds |
| Adaptive | Adaptive | Below | Swerve | Below |

The human-like probabilities are starting values to tune. Named and adaptive personalities use no coin flips, so the same play always gets the same answer.

### 8.1 Adaptive

- Let k be the number of free choices in which you went straight and n the number of free choices so far. If n < 2, estimate q = 0.35. Otherwise q = k / n.
- Free choice: go straight if q < 0.30, otherwise swerve.
- Commit phase: never in rounds 1 and 2. From round 3: never commit once you have called its bluff (gone straight against an AI commitment, or committed in the same round as the AI). Otherwise commit if you swerved in at least half of your own choices so far (choices where the AI had not committed), and don't commit if not.

## 9. Benchmarks

- Textbook seat: never commits, swerves when the AI committed, otherwise goes straight with probability 0.10.
- Typical seat: the typical driver rules.
- 400 simulations against the same AI personality.
- Par seats for the rating (01-app-wide.md, 8.4): always commit (commit every round, go straight in free choices, swerve against a commitment); firm (never commit, always straight unless the AI committed); always swerve; commit in even rounds (otherwise swerve).
- Deterministic seats: the four par seats. Deterministic personalities: bully, turn-taker, adaptive.

## 10. Coach me content

| Line | Template |
| --- | --- |
| The textbook says | Commit phase: "Committing wins if the other side then swerves, but if you both commit you crash for −10.5 each." Free choice: "With these payoffs the textbook goes straight only 1 time in 10, because a crash costs ten times what winning gains." If the AI committed: "The AI is locked into going straight. Swerving costs you 1; going straight costs you 10." |
| People usually | "Most people swerve when the other side has committed, and go straight about a third of the time otherwise." |
| So far this opponent has | "committed {c} times, gone straight {s} times in free choices, and swerved every time you committed" when true |

## 11. Debrief

- **Your result:** totals, outcome, benchmarks, the round table (Round, You, AI, Points; one row per round, top to bottom). A committed move reads "🔒 Straight", with a one-line key under the table: "🔒 committed: locked in Straight and paid 0.5." A crash's points start with 💥, keyed as "💥 crash: both went straight." Kept short so the table fits the narrow Rounds so far panel without scrolling sideways.
- **The opponent:** for example "Bully: commits half the time and rarely swerves. It crashed with you twice."
- **Turning point rule:** the first crash. If none, the first round in which a commitment made the other side swerve. If none, round 1.
- **The lesson:** "Chicken rewards whoever can make backing down impossible, as long as the other side believes it and can still back down. If both sides lock themselves in, the crash hurts both badly. Without commitment, the textbook goes straight only rarely, because the crash is so costly."
- **Example:** "In the Cuban Missile Crisis of 1962, the US announced a naval blockade and made clear it would not back off, leaving the Soviet Union to decide whether to turn its ships around. Both sides also looked for ways to let the other step back without a crash."
- **Nash equilibrium:** "Without commitment, chicken has three Nash equilibria: two where one side goes straight and the other swerves, and a mixed one where each side goes straight 1 time in 10. Committing first lets you pick the equilibrium that favours you, because the other side's best reply becomes swerving." Then how the player compared with it, and the score of the mixed equilibrium (never committing, going straight 1 time in 10) against the same opponent (01-app-wide.md, section 5).

## 12. Lesson check

**Question:** In chicken, when does committing to go straight pay off?

- A. Always, because the other side must swerve.
- B. When the other side sees the commitment and has not committed too. ✔
- C. Only in the last round.
- D. Never, because a crash is always possible.

**Explanation:** "A commitment works because it changes the other side's best reply: swerving costs them 1, a crash costs them 10. If they have committed too, nobody can back down and both crash."

## 13. Acceptance tests

1. Payoffs, including commit costs: you commit and AI swerves gives (0.5, −1); both commit gives (−10.5, −10.5); neither commits and both swerve gives (0, 0).
2. When both commit, no choice phase is shown.
3. The textbook AI swerves every time you commit, and over 100,000 free choices goes straight 0.10 ± 0.003 of the time.
4. The turn-taker never commits and alternates straight, swerve in free choices.
5. Adaptive never commits in rounds 1 or 2.
6. A reload between the commit phase and the choice phase shows the same commitments and keeps the AI's commitment unchanged.
