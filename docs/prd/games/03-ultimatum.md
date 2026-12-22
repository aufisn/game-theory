# Game 3 · Ultimatum game (with a dictator round)

`id: ultimatum` · `rulesVersion: 1`

## 1. Lesson

Textbook theory says a responder should accept any positive offer, so a proposer should offer almost nothing. Real people reject offers they see as unfair, even at a cost to themselves, so smart proposers offer much more. The dictator round shows how much people give when the other side has no power at all.

## 2. Parameters

| Parameter | Value |
| --- | --- |
| Rounds | 7, shown |
| Round 1 | Dictator round: you split 100 points; the AI cannot refuse |
| Rounds 2, 4, 6 | You propose, the AI responds |
| Rounds 3, 5, 7 | The AI proposes, you respond |
| Amount per round | 100 points |

## 3. Rules and turn structure

- **Dictator round:** you choose how many of 100 points to give the AI. The split happens. These points are recorded and shown in the debrief, but they do not count toward either score, so generosity costs nothing here. The player is told this before choosing.
- **Ultimatum rounds:** the proposer offers the responder a whole number of points from 0 to 100. The responder accepts (the split happens) or rejects (both get 0 that round).
- Each round is a separate split. The AI can remember earlier rounds (adaptive personality only).

## 4. Payoffs

| Event | You | AI |
| --- | --- | --- |
| Accepted offer of x, you proposed | 100 − x | x |
| Accepted offer of x, AI proposed | x | 100 − x |
| Rejected offer | 0 | 0 |

Score: sum over rounds 2 to 7. Maximum possible 600 between both players. Outcome against the AI: compare totals.

## 5. Inputs

| Decision | Valid | Invalid (message "Enter a whole number from 0 to 100.") |
| --- | --- | --- |
| Dictator gift | Whole number 0 to 100 | Empty, decimals, negative, over 100, letters |
| Offer as proposer | Whole number 0 to 100 (points to the AI) | Same |
| Response | Accept or Reject | |

## 6. Ties, timeouts and edge cases

- Offers of 0 and of 100 are valid. An offer of 0 accepted gives the responder 0.
- Dictator round screen: under the question, the line "Why this round: it shows what you give when the AI can't say no. Later rounds compare it with what you offer when it can.", then the note that these points don't count toward either score (added 22 Dec at the owner's request).
- Timeout: in the dictator round, gives 50. Proposing: offers 50. Responding: accepts.
- Reload: saved after every round. A reload resumes at the next round.
- Quit: saved as abandoned.

## 7. End conditions

The game ends after round 7.

## 8. AI personalities

### 8.1 As responder (rounds 2, 4, 6)

| Personality | Category | Rule |
| --- | --- | --- |
| Textbook | Textbook | Accept any offer of 1 or more; reject 0 |
| Typical person | Human-like | Accept with the probability in the table below |
| Fair-minded | Named | Accept 30 or more; reject below 30 |
| Adaptive | Adaptive | Round 2 (before you have proposed): accept 30 or more. Later: if every offer you made so far was 30 or more, accept 20 or more; otherwise accept only offers of at least min(your previous offer + 10, 40) |

Typical-person acceptance (starting values, shaped by published ultimatum studies; to be tuned):

| Offer | P(accept) |
| --- | --- |
| 0 | 0 |
| 1 to 9 | 0.05 |
| 10 to 19 | 0.30 |
| 20 to 29 | 0.55 |
| 30 to 39 | 0.80 |
| 40 and over | 0.97 |

### 8.2 As proposer (rounds 3, 5, 7)

| Personality | Rule |
| --- | --- |
| Textbook | Offer 1 |
| Typical person | Offer 40, 45 or 50 with probabilities 0.3, 0.3 and 0.4 |
| Fair-minded | Offer 50 |
| Adaptive | Round 3: offer 30. Later: track the lowest offer you have accepted (L) and the highest offer you have rejected (H). If you have rejected nothing, offer max(1, L − 10). If you have accepted nothing, offer min(50, H + 10). If both exist, offer the midpoint of H and L, rounded up. If neither exists, offer 30. |

## 9. Benchmarks

- Textbook seat: offers 1, accepts any offer of 1 or more, gives 0 in the dictator round.
- Typical seat: as proposer offers 40, 45 or 50 (0.3, 0.3, 0.4); as responder uses the acceptance table; gives 28 in the dictator round.
- 400 simulations against the same AI personality.
- Par seats for the rating (01-app-wide.md, 8.4), each giving 0 in the dictator round: offer 20 and accept anything; offer 30 and accept anything; offer 40 and accept 20 or more; offer 50 and accept 30 or more; offer 30 and accept 40 or more.
- The adaptive responder's first round used to be the typical person's coin flip; it is now a fixed rule, so a lowball offer is always punished the same way.
- The debrief also shows a fixed reference for the dictator round: in a review of more than 100 dictator experiments, people gave about 28% of the pie on average (Engel, 2011).

## 10. Coach me content

| Line | Template |
| --- | --- |
| The textbook says | Proposing: "A purely selfish responder accepts any positive amount, so the textbook offer is 1." Responding: "Rejecting leaves you with 0, so the textbook accepts any positive offer." |
| People usually | Proposing: "Most people offer 40 to 50. Offers under 20 are rejected about half the time." Responding: "Many people reject offers under 20, to punish what feels unfair." |
| So far this opponent has | "accepted offers of {list} and rejected {list}" or "offered you {list}" |

## 11. Debrief

- **Your result:** totals, outcome, benchmarks, a table of each round (proposer, offer, response, points), and your dictator gift beside the 28% reference, then your average offer in the rounds you proposed set against that gift, saying how much more (if any) you offered once the AI could refuse (added 22 Dec at the owner's request, "Add the line").
- **The opponent:** for example "Fair-minded: accepts 30 or more, offers 50."
- **Turning point rule:** the first rejected offer, by either side. If none was rejected, the round with the lowest accepted offer.
- **The lesson:** "The textbook expects responders to take anything above zero. People don't: they turn down offers that feel insulting, and proposers who know this offer close to half. Fairness is part of the game whenever the other side can say no. The dictator round shows that many people give even when nothing forces them to."
- **Example:** "When a seller makes a take-it-or-leave-it price that feels greedy, many buyers walk away even though they wanted the item, just to avoid rewarding it."
- **Nash equilibrium:** "Textbook theory says a responder should accept any offer above 0, because something beats nothing. Knowing that, the proposer's equilibrium offer is the smallest one, 1, and in the dictator round it is to give 0. Real responders often refuse low offers, which is why the textbook offer can backfire." Then how the player compared with it, and the score of offering 1 and accepting any offer above 0 against the same opponent (01-app-wide.md, section 5).

## 12. Lesson check

**Question:** In the ultimatum game, why do proposers usually offer far more than 1 point?

- A. Because the rules require a fair split.
- B. Because they expect low offers to be rejected, which leaves them with nothing. ✔
- C. Because the responder can make a counter-offer.
- D. Because both players get paid regardless.

**Explanation:** "Responders often reject offers that feel unfair, even at a cost. A proposer who expects that offers more to make sure the deal goes through."

## 13. Acceptance tests

1. Round order is dictator, you, AI, you, AI, you, AI.
2. Dictator points never change either score.
3. The textbook responder accepts 1 and rejects 0.
4. Over 100,000 simulated responses, the typical-person acceptance rate for an offer of 25 is 0.55 ± 0.01.
5. Adaptive proposer: if you accepted 20 and rejected 10, it offers 15. If you accepted only 35, it offers 25. If you rejected only 15, it offers 25.
6. Inputs "", "7.5", "-3", "101" are rejected; "0" and "100" are accepted.
