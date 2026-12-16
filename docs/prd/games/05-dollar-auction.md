# Game 5 · Dollar auction

`id: dollar-auction` · `rulesVersion: 1`

## 1. Lesson

In a dollar auction both the top bidder and the runner-up pay their bids, but only the top bidder gets the prize. Each extra raise looks sensible on its own, because it turns a sure loss into a possible win, so bidders climb past the prize's value. The way to win is not to get drawn in, or to get out early. Money already spent should not drive the next decision.

## 2. Parameters

| Parameter | Value |
| --- | --- |
| Auctions per game | 3 |
| Prize | 100 points per auction |
| Bid step | Multiples of 5 |
| Budget | 200 points per auction for each bidder, shown to both. Budgets reset each auction. |
| First bidder | Auction 1: drawn 50/50 at setup. Auctions 2 and 3: alternates |
| Turn timer when on | 10 seconds per decision (overrides the app default of 15) |

## 3. Rules and turn structure

1. The first bidder may bid or pass. A first bid must be at least 5.
2. Players then take turns. On your turn you either bid more than the current high bid, or pass.
3. A pass ends the auction if there is a high bid by the other player.
4. If the first bidder passes with no bid made, the second bidder may bid or pass. If both pass with no bid, the prize goes unsold and both score 0 for that auction.
5. A bid can never exceed 200. If the high bid is 200, the other player cannot raise and the auction ends with that bid on top.
6. When the auction ends, the top bidder pays their bid and gets the prize. The runner-up pays their own last bid, or 0 if they never bid.

## 4. Payoffs

Per auction:

| Player | Points |
| --- | --- |
| Top bidder | 100 − own top bid |
| Runner-up | −(own last bid), or 0 if they never bid |
| Unsold prize | 0 each |

Score: sum over the three auctions. Outcome against the AI: compare totals.

## 5. Inputs

| Decision | Valid | Invalid and message |
| --- | --- | --- |
| Bid | A multiple of 5, greater than the current high bid (at least 5 if there is none), at most 200. The stepper starts at high bid + 5 and moves in steps of 5. | Not a multiple of 5: "Bids go up in steps of 5." Not above the high bid: "Bid more than {high}." Over 200: "Your budget is 200." Empty, decimals, negative, letters: "Enter a whole number." |
| Pass | Button | |

Jump bids are allowed, for example from 20 straight to 150.

## 6. Ties, timeouts and edge cases

- Bids can never be equal, because each bid must exceed the high bid.
- Timeout: pass.
- If the high bid is 200, the auction ends at once; the other player is shown "You can't bid more than 200" and the auction resolves.
- Reload: saved after every bid or pass. A reload restores the current auction, the bids so far and whose turn it is.
- Quit: saved as abandoned with the auctions completed.

## 7. End conditions

An auction ends on a pass when there is a high bid by the other player, on two passes with no bid, or on a bid of 200. The game ends after auction 3.

## 8. AI personalities

| Personality | Category | Rule |
| --- | --- | --- |
| Quitter | Textbook | If no bid has been made, bid 5. Otherwise pass. |
| Typical bidder | Human-like | Below |
| Escalator | Named | Always raise by 5 while the new bid would be at most 200; otherwise pass |
| Adaptive | Adaptive | Below |

### 8.1 Typical bidder (starting values)

On its turn, with h the current high bid (0 if none):

- If h ≤ 100: pass with probability 0.05; otherwise raise to h + 5 (probability 0.7) or h + 10 (probability 0.3), capped at 200.
- If h > 100: on the first AI turn with h above 100, pass with probability 0.25; each later AI turn in the same auction adds 0.10, up to 0.95. If it does not pass, it raises by 5.

### 8.2 Adaptive

- Auction 1: value bidder (no randomness): raise by 5 while the new bid would be at most 100, the prize; otherwise pass.
- Auctions 2 and 3: look at your behaviour in earlier auctions.
  - If you ever bid above 100, it fights: it plays Escalator, raising by 5 up to 200. Bidding past the prize is punished, which is the lesson. (It used to quit here, which rewarded escalation.)
  - Otherwise, if you passed every time before the high bid passed 50, it escalates: raise by 5 until its bid would exceed 120, then pass.
  - Otherwise: value bidder.

## 9. Benchmarks

- Textbook seat: Quitter.
- Typical seat: the typical bidder rules.
- Same first bidder order and the same AI personality; 400 simulations.
- Par seats for the rating (01-app-wide.md, 8.4): never bid; bid 5 once if nobody has bid, then pass; raise by 5 up to 50; up to 95; up to 150.
- Deterministic seats: textbook and all five par seats.
- The debrief also shows "points paid by both bidders" for each auction against the prize of 100.

## 10. Coach me content

| Line | Template |
| --- | --- |
| The textbook says | "Points you've already bid are gone either way. Only ask: is the next raise worth it, knowing the other side faces the same question? The safest textbook plan is to bid little or nothing." |
| People usually | "In classroom versions, bidding often goes well past the prize's value, because each raise feels like it saves the money already bid." |
| So far this opponent has | "raised {r} times and passed {p} times; it has bid above 100 in {a} of {n} auctions" |

When the two bids add up to more than 100, an extra line: "Together you've now bid {sum}, more than the prize is worth."

## 11. Debrief

- **Your result:** totals, outcome, benchmarks, and for each auction a bid ladder, who won, what each paid and the total paid by both against the prize.
- **The opponent:** for example "Escalator: always raises by 5 until it hits its budget. Only passing early beats it."
- **Turning point rule:** the first bid at which the two players' bids together exceeded 100. If that never happened, the auction in which you scored lowest.
- **The lesson:** "Each raise looks rational on its own, because it turns a sure loss into a chance of winning. But both bidders think that way, so the bidding climbs past the prize's value. Money already spent shouldn't drive the next decision; decide before you start how far you'll go."
- **Example:** "Britain and France kept funding the Concorde airliner long after it was clear it would never pay back, partly because so much had already been spent. Economists still call this the Concorde fallacy."
- **Nash equilibrium:** "In theory, the equilibrium is for the first bidder to make one opening bid and for the other side never to answer it, so no bidding war starts. Once a war is under way, each raise looks sensible on its own, but together they cost both sides more than the prize is worth." Then how the player compared with it, and the score of bidding once and never raising against the same opponent (01-app-wide.md, section 5).

## 12. Lesson check

**Question:** You've bid 90 for a 100-point prize and the other bidder has bid 95. What's the best way to think about raising to 100?

- A. Raise, because you've already spent 90 and must protect it.
- B. Ignore the 90 you've bid; it's lost either way, so ask whether raising is likely to end the contest at a gain. ✔
- C. Always raise until you win.
- D. Raise to 200 to scare the other bidder off.

**Explanation:** "The 90 is a sunk cost: you pay it whether or not you raise. What matters is whether the next raise is likely to end with you winning at a gain, knowing the other bidder faces the same pull to keep going."

## 13. Acceptance tests

1. Top bidder at 60 and runner-up at 55: top bidder scores 40, runner-up −55.
2. First bidder passes and second bidder bids 5 then the first passes: second bidder scores 95, first scores 0.
3. Both pass with no bid: both score 0.
4. A bid of 200 ends the auction immediately.
5. Inputs 7 (not a multiple of 5), the current high bid, 205 and "abc" are rejected; high + 5 and 200 are accepted.
6. Quitter never bids after its opening 5.
7. Escalator against a player who always raises by 5 ends the auction with a bid of exactly 200.
8. With the timer on, a timeout passes after 10 seconds.
