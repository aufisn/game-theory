# Game 2 · Bargaining with a shrinking pie (Rubinstein)

`id: rubinstein-bargaining` · `rulesVersion: 1`

## 1. Lesson

When every rejected offer costs both sides, the more patient side gets the bigger share, and a good deal is usually struck at once. Delay destroys value. A deadline also matters: whoever makes the last offer before it holds extra power.

## 2. Parameters

| Parameter | Value |
| --- | --- |
| Pie | 100 points |
| Delay cost per rejected offer | Each side's cost is drawn independently from {5, 10, 15, 20, 25}%, uniformly |
| Your cost | Shown to you, and known to the AI |
| AI's cost | Hidden from you until the debrief |
| Who makes offer 1 | Drawn 50/50 at setup and shown before offer 1 |
| Maximum offers | 10. Offers alternate, so the side that does not open makes offer 10. |

## 3. Rules and turn structure

1. The proposer offers a split of 100 as "I keep k, you get 100 − k", with k a whole number from 0 to 100.
2. The responder accepts or rejects.
3. If accepted, the game ends and each side is paid (section 4).
4. If rejected, the other side becomes proposer for the next offer.
5. If offer 10 is rejected, the game ends and both get 0.

**Decision (16 Dec 2026, Salim): keep the 0 as a lesson.** Missing the deadline scores 0 for both sides, and there is no automatic settlement at the deadline. The 0 is what gives the deadline its force: if failing to agree cost nothing, neither side would have a reason to concede and the game would turn into a waiting contest. The debrief explains why holding out cost both sides (section 11).

The board shows the offer number, whose turn it is, the current value of 1 point to you ("Each point is now worth 0.81 to you" after two rejections at 10%), both sides' past offers, and the warning "Offer 10 is the last. If it is rejected, you both get 0." from offer 8 onward.

## 4. Payoffs

If an offer is accepted at offer n (n = 1 to 10), each side receives:

```
payoff = share × (1 − own cost)^(n − 1)
```

where share is the points that side gets in the accepted split. Recorded to one decimal place. If no offer is accepted, both get 0.

Example: you keep 60 at offer 3 with a 10% cost: 60 × 0.9² = 48.6.

Outcome against the AI: compare payoffs (won, drew, lost).

## 5. Inputs

| Decision | Valid | Invalid (message: "Enter a whole number from 0 to 100.") |
| --- | --- | --- |
| Proposing | Whole number k from 0 to 100, the points you keep. The screen also shows what the AI would get and what your share would be worth after discounting. | Empty, decimals, negative, over 100, letters |
| Responding | Accept or Reject buttons | |

Keeping 100 (offering 0) and keeping 0 (offering 100) are both valid.

## 6. Ties, timeouts and edge cases

- An offer worth exactly as much as rejecting is accepted by the textbook AI and by the adaptive AI (they accept when indifferent).
- Timeout as proposer: repeat your previous offer; if you have not offered yet, keep 50.
- Timeout as responder: reject, except on offer 10, where a timeout accepts.
- Reload: state is saved after every committed offer and every response. A reload restores the offer history, whose turn it is and both costs.
- Quit: saved as abandoned; no payoffs recorded.

## 7. End conditions

The game ends on the first accepted offer, or after offer 10 is rejected. The shortest game is 1 offer, the longest 10.

## 8. AI personalities

### 8.1 The textbook calculation

Let `keep[n]` be what the proposer keeps at offer n when both play the textbook strategy for this exact 10-offer game. With R the responder at offer n and c_R their cost:

```
keep[10] = 100
for n from 9 down to 1:
    s = ceil( keep[n + 1] × (1 − c_R) − 0.000001 )   // least share R accepts
    keep[n] = 100 − s
```

A responder at offer n < 10 accepts share s if `s ≥ keep[n + 1] × (1 − c_R)`. At offer 10 the responder accepts any share, including 0.

### 8.2 Personalities

| Personality | Category | As proposer | As responder |
| --- | --- | --- | --- |
| Textbook | Textbook | Keeps `keep[n]`, computed with the true costs (your public cost and its own cost) | Accepts by the rule in 8.1 |
| Typical negotiator | Human-like | First own offer keeps 55; each later own offer keeps 2 less, never below 50 | Accepts a share of at least 40 at offers 1 to 4, at least 35 at offers 5 to 9, at least 30 at offer 10; also accepts any share at least as large as what it plans to keep in its own next offer |
| Hardliner | Named | First own offer keeps 70; each later own offer keeps 3 less, never below 55 | Accepts a share of at least 45 at offers 1 to 8, at least 30 at offers 9 and 10 |
| Adaptive | Adaptive | Starts as textbook. If you have rejected an offer that was at least as good for you as the textbook value of rejecting (a "fairness rejection"), its next own offer keeps the midpoint of `keep[n]` and 50, rounded down, and every later own offer keeps 3 less than its previous one, never below 50 | Textbook rule |

Starting values in the human-like and named rows are to be tuned in testing.

## 9. Benchmarks

- Textbook seat: plays the textbook strategy with full knowledge of both costs. This is a reference, so it may use the AI's hidden cost.
- Typical seat: the typical negotiator rules.
- Same costs, same opener, same AI personality. The textbook personality is deterministic, so one simulation is exact when both seats are deterministic.
- Par seats for the rating (01-app-wide.md, 8.4), none of which uses the AI's hidden cost: quick deal (keep 50, accept 40 or more), firm then fair (start at 60 and come down 5 a round to 50; accept 45 or more until round 4, then 35), hold out (start at 70 and come down to 55; accept 50 or more until round 6, then 30), and take the first offer (keep 50, accept anything).
- No personality change was needed: the named and adaptive negotiators already answer your offers by rule, so the rating spread comes from your offers and your acceptances.

## 10. Coach me content

| Line | Template |
| --- | --- |
| The textbook says | As proposer: "The textbook offer keeps {k} and gives the AI {100−k}, the least it should accept given what waiting is worth to it." The coach estimates the AI's cost as 15% for this line and says so. As responder: "Rejecting is worth about {v} to you now, so the textbook accepts anything worth more than that." |
| People usually | "Most people open near an even split and accept offers above about a third. Offers below a fifth are often rejected." |
| So far this opponent has | "conceded {d} points per offer on average" and "rejected offers giving you {x} or more" when true |

## 11. Debrief

- **Your result:** payoffs, outcome, benchmarks, the offer-by-offer list, and "value lost to delay": 100 minus the sum of both payoffs.
- **The opponent:** the AI's cost is revealed here, for example "Hardliner with a 20% cost of delay. It asked for 70 and came down slowly."
- **Reference values:** the textbook split for this exact game, and the classic Rubinstein split for an unlimited number of offers: the opener keeps `(1 − d_other) / (1 − d_open × d_other)` of the pie, where d = 1 − cost. One line explains that the 10-offer limit gives the side making offer 10 extra power.
- **How the reference values are worded (16 Dec, owner's ask after he didn't understand the first version):** two short plain paragraphs, all numbers from this game. "Perfect play here" says who opens, what they keep, that the other side accepts at once, what you get, and why: the side with the lower cost of delay is more patient and has the upper hand (equal costs: the split comes down to the first and last offer). "The 10-offer limit" says what you would get with no limit and how much the limit costs or gives you, because whoever makes the last offer can leave the other side almost nothing.
- **No deal (only when no offer was accepted):** inside Your result, a paragraph that starts "Why you both scored 0:". It says that no offer was accepted by offer 10, so the whole pie was lost; names the best offer you turned down and what it was worth to you then, and your best offer the AI turned down and what it was worth to the AI then (each left out if there was none or it was worth 0); and explains that the 0 is what makes the deadline a real threat: each side bet the other would give in first, and when neither did, both ended with nothing.
- **Turning point rule:** the first rejection after which you finally received less than the offer you rejected was worth at that time. If there was none, use the offer that was accepted.
- **The lesson:** "Each rejection shrinks the pie for both sides, so patience is power: the side that loses less by waiting can hold out for more. Good negotiators settle quickly, because a slightly smaller share today often beats a bigger share later."
- **Example:** "A seller who must move house next week usually accepts a lower price than one who can wait months. Buyers can often sense that, and offer less."
- **Nash equilibrium:** "Both sides agreeing straight away is the Nash equilibrium of this game: the opener keeps the textbook share for offer 1 (from working back from offer 10 with both delay costs) and the other side accepts at once." Then how the player compared with it, and the score of the equilibrium split against the same opponent (01-app-wide.md, section 5).

## 12. Lesson check

**Question:** Two people bargain over 100 points and lose value with every rejection. Who should expect the larger share?

- A. Whoever speaks first, always.
- B. The side that loses less from waiting. ✔
- C. The side that asks for more at the start.
- D. They should always split 50 and 50.

**Explanation:** "Every rejection costs something. The side that loses less by waiting has the stronger threat to say no, so the other side gives up more to settle now."

## 13. Acceptance tests

1. With opener cost 10% and other cost 20%, `keep[1..10]` is 57, 53, 52, 60, 44, 69, 34, 82, 20, 100.
2. With both costs 15%, `keep[1..10]` is 43, 66, 39, 71, 34, 77, 26, 87, 15, 100.
3. With opener cost 5% and other cost 25%, `keep[1]` is 70; with opener 25% and other 5%, `keep[1]` is 13.
4. A textbook responder at offer 10 accepts a share of 0.
5. Payoff for keeping 60 at offer 3 with 10% cost is 48.6.
6. Rejection at offer 10 ends the game with both at 0.
7. Inputs "", "50.5", "-1", "101" and "abc" are rejected; "0" and "100" are accepted.
8. The AI's cost does not appear anywhere on Play, in the DOM or in accessible names, until the debrief.
9. If offer 10 is rejected, there is no automatic settlement: both score 0, and the debrief shows the "Why you both scored 0" paragraph with the best offer each side turned down. A game that ends in a deal shows no such paragraph.
