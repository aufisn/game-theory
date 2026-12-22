# Game 15 · Penalty kicks

`id: penalty-kicks` · `rulesVersion: 1`

## 1. Lesson

Mixed strategies. When the other side wins by predicting you, any habit is a gift to it. Choose at random, in the right proportions: lean toward your strength, but not so much that the other side can wait for it. At the right mix the other side has nothing to exploit, even if it knows your proportions.

## 2. Parameters

| Parameter | Value |
| --- | --- |
| Kicks | 12, shown; you always shoot, the AI keeps goal |
| Chance of a goal | Shoot left (your strong side): 50% if the keeper dives left, 95% if it dives right. Shoot right: 90% if it dives left, 20% if it dives right |
| Equilibrium | You shoot left 61% of the time; the keeper dives left 65%; you score about 66% either way |

The uneven chances were added at the owner's coordinator's request (22 Dec) so the right mix isn't 50/50 and the lesson is the proportions, not just "be random".

## 3. Rules and turn structure

Each kick you choose Left or Right while the keeper dives Left or Right at the same moment. Whether the kick scores is decided by the game's hidden draws, the same for every seat.

## 4. Payoffs

1 point per goal. The keeper's saves are shown but not compared with your goals (outcome not applicable). The rating uses the sum of each kick's chance of a goal (expected goals), so luck doesn't decide it.

## 5. Inputs

| Input | Valid |
| --- | --- |
| Shot | Shoot left / Shoot right buttons |

## 6. Ties, timeouts and edge cases

- Timeout: shoot left. Reload: saved after every kick.

## 7. End conditions

After kick 12.

## 8. AI personalities

| Personality | Category | Rule |
| --- | --- | --- |
| Textbook keeper | Textbook | Dives left 2 kicks in 3, the textbook share, but always in the order left, left, right |
| Copycat keeper | Named | Dives left on kick 1, then wherever you shot last |
| Reader | Adaptive | Estimates your chance of shooting left from what followed your last one or two shots before (blended with your overall habit, pulled toward 61%), dives to the side that lowers your chance most; when the two are within 4 points, dives left 65% of the time at random |

## 9. Benchmarks

- Textbook seat: shoot left at random with probability 0.61. Typical seat: left 0.75.
- Par seats: always left; alternate; left, left, right repeated; beat the pattern (shoot opposite the keeper's dive three kicks ago).
- Checked: beating the pattern is best against the Textbook keeper, alternating against the Copycat, and the textbook mix against the Reader (about 8 expected goals, against 5.2 for alternating and 6.2 for always left).

## 10. Coach me content

| Line | Template |
| --- | --- |
| The textbook says | Any pattern can be read; go left about 6 times in 10, at random; at that mix you score about 66% whichever way the keeper dives |
| People usually | Shoot to the strong side far too often, or switch in a neat rhythm |
| So far this opponent has | dived left on N of M kicks, plus "each time to the side you shot last" when true |

## 11. Debrief

- Round table (Kick, Shot, Dive, Chance, Goal) with a key; your left share, how often the keeper guessed your side, expected against actual goals; the chance table.
- Turning point: first time the keeper guessed your side twice in a row; else the first guess; else kick 1.
- Example: a tennis player mixing serves.
- Nash equilibrium: the mixed equilibrium and your left share; textbook seat score with the reason when low ("it dives in a pattern you can read...").
- For life: don't let habits be read.

## 12. Lesson check

A pool of 50 questions in `src/games/penalty-kicks/lesson-checks.js`.

## 13. Acceptance tests

1. Goal chances match section 2; expected goals sum each kick's chance.
2. Textbook keeper dives L, L, R repeating; Copycat dives where you shot last.
3. Reader dives to the side you favour after a clear pattern.
4. Replaying the same moves gives the same result.
