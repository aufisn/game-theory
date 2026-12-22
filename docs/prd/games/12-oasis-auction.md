# Game 12 · Oasis auction

`id: oasis-auction` · `rulesVersion: 1`

## 1. Lesson

The winner's curse in a common-value auction. The oasis is worth the same to both bidders, but neither knows exactly how much. The winner is usually the bidder whose estimate was highest, so winning is bad news about your estimate. Bid below your estimate, by more when your estimate is rougher.

## 2. Parameters

| Parameter | Value |
| --- | --- |
| Auctions | 8, shown |
| True value | a whole number from 50 to 150, drawn per auction, hidden |
| Estimates | each side gets its own: the true value plus or minus up to 25, at random |
| Bids | whole numbers from 0 to 150; 0 means no bid |

## 3. Rules and turn structure

Each auction both sides bid at the same time, sealed. You see only your own estimate. The higher bid wins and pays its bid; the winner gains the true value. A tie is settled by a coin toss. Both bids, both estimates and the true value are shown after each auction.

## 4. Payoffs

Per auction: the winner scores true value − its bid; the loser scores 0. If both bid 0, nobody wins. Score: sum over 8 auctions. Outcome against the AI: compare totals.

Theory notes for the debrief: with two bidders whose estimates are each within 25 of the value, bidding about estimate − 25 allows for the curse of winning and still leaves the winner a profit on average. Bidding your estimate wins more often and loses money on average.

## 5. Inputs

| Input | Valid |
| --- | --- |
| Bid | whole number 0 to 150, starting at your estimate |

## 6. Ties, timeouts and edge cases

- Tied bids: coin toss from the game's noise stream.
- Timeout: bid 0.
- Reload: saved after every auction.

## 7. End conditions

The game ends after auction 8.

## 8. AI personalities

| Personality | Category | Rule |
| --- | --- | --- |
| Careful bidder | Textbook | Bids its estimate − 25 |
| Straight bidder | Named | Bids exactly its estimate |
| Shadow | Adaptive | Works out how far below the true value you have been bidding, and bids 1 more than it expects you to, as long as that stays at least 10 under its own estimate; otherwise estimate − 25 |

Bids are clamped to 0 to 150. No randomness beyond the estimates.

## 9. Benchmarks

- Textbook seat: estimate − 25.
- Typical seat: estimate minus 0 to 10, at random.
- Par seats: bid your estimate; estimate − 15; estimate − 35.
- Deterministic seats: textbook and all par seats.
- Max bid 150 keeps the random seat's worst case near −50 to −110.

## 10. Coach me content

| Line | Template |
| --- | --- |
| The textbook says | "Your estimate is {e}. If you win, it's usually because your estimate was the higher of the two, so it was more likely too high. The textbook bid allows for that: about your estimate minus 25, here {e − 25}." |
| People usually | "Most people bid close to their estimate, or a little under it. Winners then often find the oasis was worth less than they paid." |
| So far this opponent has | auctions you have won, and how far below or above the true value you bid on average |

## 11. Debrief

- **Your result:** totals, outcome, rating, the round table (Oasis, Estimate, Bids as "yours / the AI's", Value, You) with a key line under it and a line chart of the true value against your bid.
- **Turning point rule:** the first auction you won and lost points on; else your best winning auction; else auction 1.
- **The lesson:** section 1.
- **Example:** "When sports teams bid for a free-agent player, the team that pays the most is often the one that rated the player most highly of all, and many record signings fail to live up to their price."
- **Nash equilibrium:** section 4's theory notes, how far below your estimate you bid on average, and the textbook seat's score against the same opponent.
- **For life:** the winner's curse, with a line on this game.

## 12. Lesson check

A pool of 50 questions in `src/games/oasis-auction/lesson-checks.js`. Topics: why winning is bad news, shading a bid, rough versus good estimates, common value versus private value, everyday cases (house bidding, transfers, online auctions).

## 13. Acceptance tests

1. The higher bid wins and scores value − bid; the loser scores 0; both 0 means no winner.
2. Every estimate is within 25 of the true value, and every value is from 50 to 150.
3. Careful bidder bids estimate − 25; Straight bidder bids its estimate.
4. Bids outside 0 to 150 or not whole are refused.
5. Replaying the same moves gives the same result.
