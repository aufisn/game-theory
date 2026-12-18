# Game 7 · Stag hunt

`id: stag-hunt` · `rulesVersion: 1`

## 1. Lesson

Both players do best if both hunt the stag, but hunting the stag alone gets you nothing, while the hare is safe. So the game is about trust, not temptation. There are two stable outcomes: the better one needs confidence in the other side; the safer one needs none.

## 2. Parameters

| Parameter | Value |
| --- | --- |
| Rounds | 10, shown |

## 3. Rules and turn structure

Each round both players choose Stag or Hare at the same time. The human commits first; the AI decides from history only. Both choices are revealed and scored.

## 4. Payoffs

Per round, (you, AI):

| | AI hunts stag | AI hunts hare |
| --- | --- | --- |
| You hunt stag | 4, 4 | 0, 3 |
| You hunt hare | 3, 0 | 3, 3 |

Score: sum over 10 rounds. Maximum 40 (stag every round with a partner who does the same); hare every round guarantees 30. Outcome against the AI: compare totals.

Theory notes for the debrief: (Stag, Stag) is the best outcome for both. (Hare, Hare) is also stable, and it is the safer one: against a partner who is equally likely to pick either, hare earns 3 and stag earns 2. Stag is worth choosing only if you think the AI will pick stag with probability at least 0.75.

## 5. Inputs

| Input | Valid |
| --- | --- |
| Choice | Stag or Hare buttons |

## 6. Ties, timeouts and edge cases

- Timeout: Hare.
- Reload: saved after every round.
- Quit: saved as abandoned.

## 7. End conditions

The game ends after round 10.

## 8. AI personalities

"Your last choice" means your choice in the previous round.

| Personality | Category | Rule |
| --- | --- | --- |
| Cautious | Textbook | Hare every round (the safe choice) |
| Typical hunter | Human-like | Round 1: stag with probability 0.60. Later: stag with probability 0.90 if your last choice was stag, 0.30 if it was hare |
| Trusting | Named | Stag every round, except hare with probability 0.05 |
| Mirror | Named | Round 1: stag. Later: your last choice |
| Adaptive | Adaptive | Let p = (your stag choices + 1) / (rounds played + 2). Choose stag if p ≥ 0.75, otherwise hare. With no history p is 0.5, so it starts with hare: you have to show it you'll hunt stag. No randomness |

The human-like and trusting probabilities are starting values to tune.

## 9. Benchmarks

- Textbook seat: hare every round, which scores exactly 30.
- Typical seat: the typical hunter rules.
- 400 simulations against the same AI personality.
- Par seats for the rating (01-app-wide.md, 8.4): always stag; mirror (stag in round 1, then the AI's last choice); stag until let down (switch to hare after the AI has chosen hare twice, the latest last round).
- Deterministic seats: textbook and all three par seats.

## 10. Coach me content

| Line | Template |
| --- | --- |
| The textbook says | "Stag pays more only if you're at least 75% sure the AI picks stag too. Hare is safe: 3 points whatever happens." |
| People usually | "Most people start with stag and keep at it while the other side does. One failed stag often pushes them to hare for good." |
| So far this opponent has | "picked stag in {s} of {n} rounds" plus "and copied your last choice every time" when true |

## 11. Debrief

- **Your result:** totals, outcome, benchmarks (the textbook's 30 is fixed), the round table (Round, You, AI, Points; one row per round, top to bottom) with Stag or Hare for each side.
- **The opponent:** for example "Mirror: starts with stag, then copies your last choice."
- **Turning point rule:** the first round where one player chose stag and the other hare. If none, round 1.
- **The lesson:** "Nobody gains by cheating here; the risk is being let down. When trust is uncertain, both sides drift to the safe, worse outcome. Signals of commitment and a history of showing up are what move a group to the better one."
- **Example:** "A group of neighbours agrees to clean up a shared park on Saturday. If enough show up, the job is quick and the park is lovely; if you go alone, you waste your morning. Many stay home unless they're sure the others will come."
- **Nash equilibrium:** "Stag hunt has two Nash equilibria in plain moves: both hunt stag (4 each, the better one) and both hunt hare (3 each, the safe one). There is also a mixed one. Neither side gains by switching alone from either, so which one you land on comes down to trust." Then how the player compared with it, and the score of always hunting hare (the safe equilibrium) against the same opponent (01-app-wide.md, section 5).

## 12. Lesson check

**Question:** In the stag hunt, why might a sensible player pick hare even though stag and stag is best for both?

- A. Because hare is worth more than stag.
- B. Because stag pays only if the other player also picks stag, and hare is safe either way. ✔
- C. Because the other player always picks hare.
- D. Because picking hare punishes the other player.

**Explanation:** "Hare guarantees 3. Stag gives 4 only if the other side also goes for it, and 0 if not. Unless you're fairly sure of your partner, the safe choice is tempting, even though both would do better together."

## 13. Acceptance tests

1. Payoffs match section 4 for all four combinations.
2. Cautious picks hare every round; the textbook benchmark is exactly 30.
3. Mirror against you choosing S, H, H, S plays S, S, H, H.
4. Adaptive after you chose stag in 7 of 8 rounds picks stag (p = 0.8); after 5 of 8 it picks hare (p = 0.6).
5. Over 100,000 simulated first rounds, the typical hunter picks stag 0.60 ± 0.005 of the time.
