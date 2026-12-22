# Game 16 · Centipede

`id: centipede` · `rulesVersion: 1`

## 1. Lesson

Backward induction against trust. Working back from a known last turn, each mover gains by taking one step before the other, so logic says take at once. Yet players who pass for a while both earn far more. Trust step by step, watch whether it is returned, and step out just before the other side does.

## 2. Parameters

| Parameter | Value |
| --- | --- |
| Pots | 4; you move first in pots 1 and 3, the AI in pots 2 and 4 |
| Turns per pot | up to 6, alternating |
| Taking at turn t | taker gets t + 2, the other t |
| Nobody takes | the last mover (turn 6) gets 7, the other 9 |

## 3. Rules and turn structure

On each turn the mover takes (the pot ends) or passes (the pot grows by 1 for each side and the other side moves).

## 4. Payoffs

Points per pot as in section 2; score is the sum over 4 pots; outcome compares totals. Taking at turn 1 every pot gives the two sides 16 between them; pots that reach turn 5 or 6 give about 50.

## 5. Inputs

Take / Pass buttons.

## 6. Ties, timeouts and edge cases

- Timeout: take. Reload: saved after every turn.

## 7. End conditions

After pot 4.

## 8. AI personalities

| Personality | Category | Rule |
| --- | --- | --- |
| Logician | Textbook | Takes at its first chance, every pot |
| Late taker | Named | Passes until turn 5, then takes at its first turn from turn 5 on |
| Reader | Adaptive | Waits until its last turn. If you took at your first chance last pot, it takes at its first chance. For each pot in a row where you didn't take, it takes one of its turns earlier |

## 9. Benchmarks

- Textbook seat: take at once. Typical seat: passes with probability 0.85, 0.6, 0.3 at its first, second and third move.
- Par seats: pass once then take; pass twice then take; never take.
- Checked: textbook is best against the Logician (8); pass twice is best against the Late taker (24, textbook 14); pass once is best against the Reader (22; textbook 8, never take 12).

## 10. Coach me content

| Line | Template |
| --- | --- |
| The textbook says | Work back from the last turn; logic says take at your first chance, but only if the other side follows the same logic |
| People usually | Pass a few turns and take near the end |
| So far this opponent has | taken the pot N times, at turn ... |

## 11. Debrief

- Pot table (Pot, First, Taken, You, AI) with a key; the board shows the pot ladder (what each turn pays) and the AI's opening pass in its pots.
- Turning point: first pot taken at turn 1 or 2; else the first pot the AI took; else pot 1.
- Example: neighbours lending tools.
- Nash equilibrium: subgame perfect play is to take at once; textbook score with the reason when low ("it passes while the pot is small...").
- For life: give trust step by step.

## 12. Lesson check

A pool of 50 questions in `src/games/centipede/lesson-checks.js`.

## 13. Acceptance tests

1. Payoffs match section 2 for takes at every turn and for no take.
2. Logician takes at its first move; Late taker takes at its first turn from 5.
3. Reader takes at its first chance after you took at yours, and earlier each pot you never take.
4. Replaying the same moves gives the same result.
