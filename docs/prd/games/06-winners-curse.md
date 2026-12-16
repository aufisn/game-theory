# Game 6 · Winner's curse ("acquire a company")

`id: winners-curse` · `rulesVersion: 1`

## 1. Lesson

When the other side knows more than you and accepts your offer, their acceptance is bad news: it tells you the thing is worth less than you hoped. Here every positive offer loses points on average, so the best offer is 0. Most people offer far more.

## 2. Parameters

| Parameter | Value |
| --- | --- |
| Deals | 8, shown |
| Company value to the seller (V) | Whole number from 0 to 100, uniform, drawn fresh for each deal at setup. Known to the seller only. |
| Company value to you | 1.5 × V |
| Offers | One take-it-or-leave-it offer per deal |
| Difficulty | Does not apply. The Setup screen hides the difficulty selector for this game. |

## 3. Rules and turn structure

For each deal:

1. You see: "The company is worth between 0 and 100 to its owner, every value equally likely. In your hands it will be worth 1.5 times what it's worth to the owner. The owner knows the exact value. Make one offer."
2. You offer a whole number from 0 to 100.
3. The seller accepts if your offer is at least V, and rejects otherwise.
4. The value V is revealed, with your points for the deal.

All eight values are drawn at setup, so a reload cannot change them.

## 4. Payoffs

| Event | You | Seller |
| --- | --- | --- |
| Accepted (offer b ≥ V) | 1.5 × V − b | b − V |
| Rejected | 0 | 0 |

Score: sum over 8 deals, to one decimal place. The seller's points are shown, but the outcome against the AI is "not comparable", because the seller's rule never changes and it is not trying to beat you.

Expected points for an offer b, before you know V:

```
E(b) = −b × (b + 1) / 404
```

E(0) = 0, E(30) ≈ −2.3, E(60) ≈ −9.1, E(100) = −25. Every positive offer loses on average. If an offer b is accepted, the average company value is b / 2, worth 0.75 × b to you, so the average result when accepted is −0.25 × b.

## 5. Inputs

| Input | Valid | Invalid (message "Enter a whole number from 0 to 100.") |
| --- | --- | --- |
| Offer | Whole number 0 to 100 | Empty, decimals, negative, over 100, letters |

## 6. Ties, timeouts and edge cases

- An offer equal to V is accepted.
- An offer of 0 is accepted only when V = 0, for 0 points.
- Timeout: no offer is made for that deal; it scores 0 and is recorded as `timedOut: true`, not as an offer of 0.
- Reload: saved after every deal.
- Quit: saved as abandoned.

## 7. End conditions

The game ends after deal 8.

## 8. AI personalities

One only: **Seller** (category Textbook). Accept if the offer is at least V; otherwise reject. There is nothing to learn about the opponent; the lesson is about what an acceptance means.

## 9. Benchmarks

- Textbook seat: offers 0 every deal. Its score is exactly 0 in every game.
- Typical seat: offers a whole number drawn uniformly from 50 to 75 each deal, reflecting that most people in the classic experiment offered between 50 and 75 (Samuelson and Bazerman; figure noted as likely, from secondary sources).
- Same eight values as the real game; 400 simulations.
- Par seats for the rating (01-app-wide.md, 8.4): offer 25 every deal; offer 50 every deal.
- **Rating on expected points:** the rating uses the expected result of each offer before the value is known (section 4: −b(b + 1) ÷ 404), summed over the deals, not the points actually won. Otherwise a lucky high value could rate a bad offer well. Offering 0 every deal rates 100%, offering 25 about 85%, offering 50 about 40%, and offers in the typical 50 to 75 range near 0%. The debrief says the rating uses expected points.
- Difficulty does not apply: there is one seller.

## 10. Coach me content

| Line | Template |
| --- | --- |
| The textbook says | "If the owner accepts {b}, the company is worth between 0 and {b} to them, {avg} on average, so {avg15} to you. That's less than {b}." Shown live as the offer changes. |
| People usually | "Most people offer between 50 and 75, reasoning from the average value of 50 without thinking about what acceptance tells them." |
| So far | "You've won {w} of {n} deals and your accepted deals averaged {x} points each." |

## 11. Debrief

- **Your result:** total, benchmarks, a table of the eight deals (offer, value, accepted, points), and a chart of expected points against offer size with your offers marked.
- **The opponent:** "The owner accepted any offer at or above the company's true value."
- **Turning point rule:** the first accepted deal that lost points. If none lost points, the deal with your highest offer.
- **The lesson:** "The owner only says yes when your offer is at least what the company is worth to them, so a yes means the company is at the low end of what you hoped. Here that effect beats the 50% gain you add, and every positive offer loses on average. When the other side knows more and decides whether to deal, ask what their yes would tell you."
- **Example:** "A used car that a private seller is happy to let go at your price is more likely to have a problem you can't see. Economists call this the market for lemons."
- **Nash equilibrium:** "The owner here follows a fixed rule: it sells whenever your offer covers its value. So the equilibrium is simply your best reply to that rule, which is to offer 0. Any offer above 0 loses points on average, because a yes means the company is worth less than you hoped." Then how the player compared with it, and the score of offering 0 every deal against the same opponent (01-app-wide.md, section 5).

## 12. Lesson check

**Question:** Why does every positive offer lose points on average in this game?

- A. Because the seller lies about the value.
- B. Because an accepted offer means the value is at most your offer, about half your offer on average, and 1.5 times that is still less than you paid. ✔
- C. Because the company is worth nothing to you.
- D. Because offers are capped at 100.

**Explanation:** "If the owner accepts b, the company is worth between 0 and b to them, b/2 on average, so 0.75 × b to you. You paid b, so on average you lose a quarter of your offer."

## 13. Acceptance tests

1. Offer 60, V = 40: accepted, you score 0, seller scores 20.
2. Offer 60, V = 61: rejected, both 0.
3. Offer 50, V = 50: accepted, you score 25.
4. Offer 0, V = 0: accepted, both 0.
5. Over 1,000,000 simulated deals, the mean result of offering 60 is −9.06 ± 0.05.
6. The textbook benchmark is exactly 0.
7. The difficulty selector is not shown on Setup for this game.
