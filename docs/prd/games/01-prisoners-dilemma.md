# Game 1 · Repeated prisoner's dilemma

`id: prisoners-dilemma` · `rulesVersion: 1`

## 1. Lesson

In a one-off prisoner's dilemma, defecting is always better for you. When the game may go on, cooperation can hold, because defecting today costs you cooperation tomorrow. Nice, retaliating, forgiving and clear strategies do well.

## 2. Parameters

| Parameter | Value |
| --- | --- |
| Rounds | Hidden length L, drawn at setup (section 3.1) |
| Minimum rounds | 5 |
| Chance the game ends after each round from round 5 on | 25% (was 10% until 16 Dec) |
| Maximum rounds | 30 (not shown to the player) |
| Setup option: Mistakes | Off (default) or On. On means each executed move is flipped with probability 5%. |

## 3. Rules and turn structure

### 3.1 Game length

At setup, draw L from the `setup` stream:

```
L = 5
while L < 30:
    if setupRng() < 0.10: break
    L = L + 1
```

So the game always has at least 5 rounds, ends after round 5 with probability 25%, and so on, with a hard cap of 30. Expected length is about 8 rounds. Raised from 10% on 16 Dec because games ran long. 25% keeps the chance of another round at 75%, above the 2 in 3 that tit-for-tat needs with these points, so cooperating still pays; above about 33% one-off defection would pay against tit-for-tat, and above 50% always defecting wins against every opponent. L is stored in the hidden state and never shown during play.

The player is told: "No fixed number of rounds. You play at least 5, and from round 5 on, each round has a 25% chance of being the last." The header shows the round with a status, never a total: "Round 3 · at least 5 rounds" before round 5, and "Round 13 · could end any round now" from round 5 on. (Wording changed 16 Dec after "1 in 10" was misread as "round 1 of 10".) The cap of 30 is not shown, because a known last round changes the game.

### 3.2 Each round

1. Both players choose Cooperate or Defect at the same time. The human commits first; the AI decides from history only.
2. If Mistakes is On, each player's chosen move is flipped independently with probability 0.05, using the `noise` stream. The flipped move is the executed move.
3. Both executed moves are revealed. Payoffs use executed moves.
4. If the round number equals L, the game ends.

With Mistakes On, the player sees "Your move was flipped by a mistake" when their own move was flipped. The player sees only the AI's executed move during play. The debrief shows the AI's intended moves too.

## 4. Payoffs

Per round, (you, AI):

| | AI cooperates | AI defects |
| --- | --- | --- |
| You cooperate | 3, 3 | 0, 5 |
| You defect | 5, 0 | 1, 1 |

Score: sum of payoffs over all rounds. Outcome against the AI: won if your total is higher, drew if equal, lost if lower.

## 5. Inputs

| Input | Valid | Invalid |
| --- | --- | --- |
| Move | Cooperate or Defect, as two buttons | Nothing else can be entered |

## 6. Ties, timeouts and edge cases

- Timeout: your move is your previous chosen (not executed) move; in round 1, Cooperate.
- Reload: the saved state includes L, the round history (chosen and executed moves for both), and the generator states. A reload between rounds resumes at the next round. A reload after the human committed but before the AI revealed does not exist, because the round resolves and saves as a single step.
- Quit: saved as abandoned with the rounds played.
- If Mistakes is On, personalities that react to the player react to the player's executed moves, because they cannot see intentions.

## 7. End conditions

The game ends after round L. It cannot end before round 5 or after round 30.

## 8. AI personalities

In the rules below, "the player's last move" means the player's executed move in the previous round.

| Personality | Category | Rule |
| --- | --- | --- |
| Always defect | Textbook | Defect every round |
| Typical player | Human-like | Probabilistic, below |
| Tit-for-tat | Named | Cooperate in round 1; then copy the player's last move |
| Generous tit-for-tat | Named | Like tit-for-tat, but after the player defected, cooperate anyway with probability 0.10 |
| Grim trigger | Named | Cooperate until the player defects once; then defect for the rest of the game |
| Adaptive | Adaptive | Below |

### 8.1 Typical player (human-like)

Probability of cooperating, by the previous round's executed moves (player, AI). Starting values, to tune in testing.

| Situation | P(cooperate) |
| --- | --- |
| Round 1 | 0.50 |
| After (C, C) | 0.85 |
| After (D, C): the player defected on the AI | 0.30 |
| After (C, D): the AI defected on a cooperating player | 0.60 |
| After (D, D) | 0.20 |

### 8.2 Adaptive

Rounds 1 to 3: play tit-for-tat. Round 4: if neither side has defected yet, defect once as a probe, to test whether the player lets it go. From then on, classify the player using only the last six completed rounds (so a change of style is noticed), checking these in order:

1. **Defector:** the player defected in 60% or more of those rounds. Then defect.
2. **Pushover:** at least once the player cooperated in the round right after the AI defected, and never defected right after an AI defection. Then defect with probability 0.50, otherwise cooperate.
3. **Reciprocator:** the player's move matched the AI's previous move in 75% or more of those rounds. Then play generous tit-for-tat (forgive with probability 0.10).
4. Otherwise: tit-for-tat.

Reclassify every round. Hard always plays this personality (01-app-wide.md, 3.2).

## 9. Benchmarks

- Textbook seat: always defect.
- Typical seat: the human-like model in section 8.1, applied from the player's side.
- Same L, same Mistakes setting, same AI personality. 400 simulations.
- Par seats for the rating (01-app-wide.md, 8.4): always cooperate, tit-for-tat, grim trigger, and tit-for-two-tats (defect only after the AI defected twice in a row).
- Deterministic seats: textbook and all four par seats. Deterministic personalities: always defect, tit-for-tat, grim trigger.
- Against the adaptive opponent the best standard strategy is tit-for-tat; always cooperating scores far lower, because the round-4 probe finds it out.

## 10. Coach me content

| Line | Template |
| --- | --- |
| The textbook says | "A purely selfish player defects every round, because defecting pays more whatever the other side does this round." |
| People usually | Round 1: "About half of people cooperate in the first round." After mutual cooperation: "Most people keep cooperating after a round where both cooperated." After the AI defected: "Many people hit back once, then try cooperating again." |
| So far this opponent has | "cooperated in {c} of {n} rounds" plus, if true, "and copied your last move every time" or "and never cooperated after you defected" |

Extra coach line from round 5: "Each round from now has a 25% chance of being the last, so on average about 3 more rounds are left."

## 11. Debrief

- **Your result:** totals, outcome, benchmarks, the round table (Round, You, AI, Points; one row per round, top to bottom), and the cooperation rate of each side. With Mistakes On, a flipped move reads like "Defect (mistake, meant cooperate)". During play the same table shows under "Rounds so far", without the mistake notes.
- **The opponent:** for example "Tit-for-tat: cooperates first, then copies your last move. It cooperated in 9 of 12 rounds."
- **Turning point rule:** the first round in which either player defected right after a round of mutual cooperation. If there was none and both cooperated throughout, say "Neither side ever broke cooperation." If the first move of the game was a defection by either side, use round 1.
- **The lesson:** "When the game might continue, defecting today costs you cooperation tomorrow. With these payoffs, cooperation can hold as long as the chance of another round is at least 50%; here it is 75%. Strategies that start nice, hit back, forgive and are easy to read did best in Axelrod's computer tournaments."
- **Example:** "On quiet stretches of the Western Front in 1914 and 1915, opposing units often held back fire as long as the other side did. Each side knew it would face the same enemy tomorrow."
- **Nash equilibrium:** "In a single round, both defecting is the only Nash equilibrium: whatever the AI does, defecting pays you more. Over repeated rounds, cooperation can also be an equilibrium, because each round has a 75% chance of another one after it. That is enough for a reply-in-kind strategy to make cheating not worth it." Then how the player compared with it, and the score of always defecting against the same opponent (01-app-wide.md, section 5).

## 12. Lesson check

**Question:** Why can both players keep cooperating in this game, even though defecting pays more in any single round?

- A. Because the AI is programmed to be kind.
- B. Because there's a good chance of more rounds, so a defection today can cost you cooperation in later rounds. ✔
- C. Because cooperating always earns more than defecting in a single round.
- D. Because the last round is announced in advance.

**Explanation:** "In one round, defecting always pays more. What changes things is the future: with a 90% chance of another round, the cooperation you'd lose by defecting is worth more than the one-round gain."

## 13. Acceptance tests

1. Payoff table matches section 4 for all four combinations.
2. Over 100,000 setup draws, L is never below 5 or above 30; P(L = 5) is 0.25 ± 0.005; mean L is 8.0 ± 0.05.
3. Tit-for-tat against the sequence C, D, D, C plays C, C, D, D.
4. Grim trigger never cooperates after the first player defection.
5. With Mistakes On, over 100,000 simulated moves the flip rate is 0.05 ± 0.003; with Mistakes Off it is exactly 0.
6. Reloading after round 7 of a game with L = 12 continues to round 12 with the same AI moves as an uninterrupted run.
7. The AI's view in round n contains no information about the player's round n move.
