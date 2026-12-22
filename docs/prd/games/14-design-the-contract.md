# Game 14 · Design the contract

`id: design-the-contract` · `rulesVersion: 1`

## 1. Lesson

Screening. When you can't see quality and everyone claims to be good, asking tells you nothing. Design the choice so people sort themselves: pay mostly for results, and the able take it while the rest turn it down. Make the bonus just big enough for the able to say yes, and no bigger.

## 2. Parameters

| Parameter | Value |
| --- | --- |
| Hires | 8, shown |
| Summit value | 20 to you, if the guide reaches it |
| Guide types | Expert (reaches the summit 9 times in 10) or Novice (1 time in 10), hidden; both claim to be experts |
| Guide's reserve | a guide signs only if the contract is worth at least 4 to them on average |
| Contracts | 7 flat; 5 now + 3 at the summit; 3 now + 6; 1 now + 9; 0 now + 12 |

## 3. Rules and turn structure

Each hire you post one contract. One guide answers, signs or refuses, and if signed, climbs. You see the type and the result after each hire.

## 4. Payoffs

Per hire, (you, guide): not signed 0, 0. Signed: you get 20 − bonus if the summit is reached, minus the base; the guide gets base, plus bonus at the summit.

Average points for you if a guide signs:

| Contract | Expert signs? | Your average with an expert | Honest novice signs? | Your average with a novice |
| --- | --- | --- | --- | --- |
| 7 flat | yes | 11 | yes | −5 |
| 5 + 3 | yes | 10.3 | yes | −3.3 |
| 3 + 6 | yes | 9.6 | no | 0 |
| 1 + 9 | yes | 8.9 | no | 0 |
| 0 + 12 | yes | 7.2 | no | 0 |

Score: the sum of actual points is shown; the rating uses the sum of average points, so the luck of each climb doesn't decide it. The outcome against the AI is shown as not applicable.

Theory notes for the debrief: 3 now + 6 at the summit is the cheapest contract that experts sign and honest novices turn down, a screening equilibrium. Bigger bonuses screen too but give away more of the summit.

## 5. Inputs

| Input | Valid |
| --- | --- |
| Contract | one of the five buttons |

## 6. Ties, timeouts and edge cases

- Timeout: no contract posted for that hire (0, 0).
- Reload: saved after every hire.

## 7. End conditions

The game ends after hire 8.

## 8. AI personalities

| Personality | Category | Rule |
| --- | --- | --- |
| Honest guides | Textbook | Half experts, half novices; each knows its chances and signs only if the contract is worth at least 4 on average |
| Overconfident novices | Named | Half and half, but novices believe they reach the summit 1 time in 2, so they sign bonus contracts an honest novice would refuse |
| Word of mouth | Adaptive | 3 in 10 applicants start as experts; each posted contract with a bonus of 6 or more raises that by 1 in 10, each with 5 or more up front lowers it by 1 in 10, between 2 and 8 in 10. Guides know their chances |

Which type answers and how each climb goes come from the game's hidden draws, the same for every seat.

## 9. Benchmarks

- Textbook seat: 3 now + 6 at the summit every time.
- Typical seat: 7 flat 0.3, 5 + 3 0.4, 3 + 6 0.2, 1 + 9 0.1.
- Par seats: always 7 flat; always 5 + 3; always 1 + 9; always 0 + 12.
- Rating score: expected points.
- Checked: textbook is best against Honest guides and Word of mouth; 1 + 9 is best against Overconfident novices.

## 10. Coach me content

| Line | Template |
| --- | --- |
| The textbook says | "An honest novice signs only if base + 0.1 × bonus is at least 4; an expert if base + 0.9 × bonus is. 3 now + 6 at the summit is the cheapest contract experts sign and honest novices turn down, so only experts take it." |
| People usually | "Most people pick a flat fee or a small bonus, which feels safe. Novices sign those too, and you pay them whatever happens." |
| So far this opponent has | guides who signed, how many were novices, how many refused |

## 11. Debrief

- **Your result:** totals, rating, the hire table (Hire, Pay as "now + at the summit", Guide, Result as Refused, Summit or Failed, You) with a key line under it, and the contract table from section 4.
- **Turning point rule:** the first novice your contract let in; else the first time a contract kept a novice out; else hire 1.
- **The lesson:** section 1.
- **Example:** "A shop that pays its sales staff mostly on commission tends to attract people who are confident they can sell, while those who doubt themselves look for a job with a fixed wage."
- **Nash equilibrium:** section 4's theory notes, how often you posted the textbook contract and how many novices signed, and the textbook seat's score, with the reason when it is low ("its novices overrate themselves and sign that contract too").
- **For life:** screening, with a line on this game.

## 12. Lesson check

A pool of 50 questions in `src/games/design-the-contract/lesson-checks.js`. Topics: screening, why asking fails, paying for results, adverse selection, overconfidence, reputation, everyday cases (commission, insurance excess, deposits, warranties).

## 13. Acceptance tests

1. Signing: experts sign every contract; honest novices sign only 7 flat and 5 + 3.
2. Overconfident novices also sign 3 + 6, 1 + 9 and 0 + 12.
3. Payoffs match section 4 for a signed summit, a signed failure and a refusal.
4. Word of mouth share moves by 1 in 10 per contract as in section 8, within 2 and 8 in 10.
5. Replaying the same moves gives the same result.
