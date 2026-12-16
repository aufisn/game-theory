# Game 10 · Hotelling's location game (with a pricing phase)

`id: hotelling` · `rulesVersion: 1`

## 1. Lesson

When prices are fixed, two sellers crowd into the middle of the market, because moving toward the centre steals customers. Once they can compete on price, being in the same spot triggers a price war, so sellers do better by spreading out and charging more.

## 2. Parameters

| Parameter | Value |
| --- | --- |
| Rounds | 10, shown |
| Phase 1 | Rounds 1 to 5: choose a spot only; the price is fixed at 1 for both |
| Phase 2 | Rounds 6 to 10: choose a spot, see the other's spot, then choose a price |
| Street | Spots 0 to 10 (11 spots) |
| Customers | One at each spot, 11 in all. Every customer buys exactly one item each round. |
| Prices in phase 2 | Low = 1, Medium = 2, High = 3 |
| Customer's cost in phase 2 | Price + 0.5 × distance walked |

### 2.1 Design change from the app spec

The app spec had spot and price chosen together. Checking every combination showed that with simultaneous spot and price choice, the only stable outcome is both sellers in the middle charging Medium, so the pricing phase would not teach its lesson. Version 1 therefore splits each phase 2 round into two steps: spots first and revealed, then prices. With that order, sellers at the same spot are pushed down to Low (5.5 each), while sellers at spots 2 and 8 both charge High (16.5 each). This keeps the spec's spots, prices and walking cost.

## 3. Rules and turn structure

### 3.1 Phase 1 (rounds 1 to 5)

1. Both choose a spot at the same time. The human commits first; the AI decides from history only.
2. Each customer buys from the nearer seller. A customer exactly halfway, or at a spot both sellers share, splits: half a sale to each.
3. Revenue = sales × 1.

### 3.2 Phase 2 (rounds 6 to 10)

1. **Spot step:** both choose a spot at the same time. Spots are revealed.
2. **Price step:** both choose Low, Medium or High at the same time, knowing both spots.
3. Each customer buys from the seller with the lower cost (price + 0.5 × distance). Equal cost splits half a sale to each.
4. Revenue = sales × own price.

Before round 6, the app shows: "From now on you also set a price. Customers pay the price plus 0.5 for each step they walk, and buy from whoever is cheaper for them."

## 4. Payoffs

Score: total revenue over 10 rounds, to one decimal place. Outcome against the AI: compare totals.

Reference values:

| Situation | You | AI |
| --- | --- | --- |
| Phase 1, both at 5 | 5.5 | 5.5 |
| Phase 1, you at 4, AI at 5 | 5 | 6 |
| Phase 2, both at 5, both Low | 5.5 | 5.5 |
| Phase 2, both at 5, you Medium, AI High | 22 | 0 |
| Phase 2, you at 2, AI at 8, both High | 16.5 | 16.5 |
| Phase 2, you at 2 Medium, AI at 8 High | 13 | 13.5 |

## 5. Inputs

| Decision | Valid |
| --- | --- |
| Spot | Tap one of the 11 spots on the street, then "Lock in". The spot you chose last round is preselected. |
| Price (phase 2) | Low, Medium or High buttons |

## 6. Ties, timeouts and edge cases

- Both sellers at the same spot: in phase 1 each gets 5.5. In phase 2 the cheaper seller gets every customer; equal prices split 5.5 sales each.
- Half sales are allowed and shown with one decimal.
- Timeout: spot step keeps your previous spot (spot 5 in round 1); price step keeps your previous price (Medium in round 6).
- Reload: saved after the spot step and after each round. A reload during the price step shows both spots and asks for the price again.
- Quit: saved as abandoned.

## 7. End conditions

The game ends after round 10.

## 8. AI personalities

### 8.1 Shared calculations

- **Phase 1 best spot against spot s:** the spot with the most sales against s. Ties go to the spot closest to 5, then the lower spot.
- **Price equilibrium for two spots:** a pair of prices where neither seller can earn more by changing only their own price. Some spot pairs have two (for example both at 5: Low and Low, or Medium and Medium); use the one with the lower total price. Four spot pairs have none: 0 and 3, 1 and 4, 6 and 9, 7 and 10 (in either order).
- **Phase 2 best spot against spot s:** the spot that earns the most revenue against s when both then play the price equilibrium for those spots. Spot pairs with no price equilibrium are skipped. Ties as in phase 1.

### 8.2 Personalities

| Personality | Category | Spot | Price (phase 2) |
| --- | --- | --- | --- |
| Textbook | Textbook | Round 1: 5. Later: the best spot (phase 1 or phase 2 rule) against your spot last round | The price equilibrium for the two spots; if there is none, the best reply to your price last round (Medium if none) |
| Typical seller | Human-like | Round 1: uniform from 3 to 7. Later: move 1 step toward your last spot with probability 0.6, otherwise stay. In phase 2, if both were at the same spot last round, instead move 2 steps away from you with probability 0.5 (staying on the street) | If the spots are the same: Low 0.5, Medium 0.4, High 0.1. Otherwise: Low 0.2, Medium 0.5, High 0.3 |
| Copycat | Named | Round 1: 5. Later: your spot last round | Your price last round (Medium in round 6) |
| Adaptive | Adaptive | Predict your spot as 0.5 × your last spot + 0.3 × the one before + 0.2 × the one before that, rounded (use what exists, reweighted). Play the best spot against the prediction | Same spots: Low. Otherwise: the best reply to your most common phase 2 price so far (Medium if none); ties go to the higher price |

The human-like probabilities are starting values to tune.

## 9. Benchmarks

- Textbook seat: the textbook rules from your side.
- Typical seat: the typical seller rules.
- 400 simulations against the same AI personality.
- Par seats for the rating (01-app-wide.md, 8.4): middle at Medium (spot 5, price Medium every round); middle then step aside (spot 5 in phase 1; in phase 2, two steps from the AI's last spot (to its right if it was at 5 or below, otherwise to its left), at the price equilibrium); copy (the copycat rules from your side); edge at High (spot 0, price High).
- Deterministic seats: textbook and all four par seats. Deterministic personalities: textbook, copycat, adaptive. No personality change was needed.

## 10. Coach me content

| Line | Template |
| --- | --- |
| The textbook says | Phase 1: "With prices fixed, moving toward the middle wins customers, so the textbook ends up at spot 5." Phase 2 spot: "If you share a spot, prices fall to Low. Spreading out lets both of you charge more." Phase 2 price: "At these spots, the stable prices are {pa} for you and {pb} for the AI." |
| People usually | "Most people drift toward the middle, and many cut prices when the other seller is close." |
| So far this opponent has | "stood at {spots}" and in phase 2 "charged {prices}" |

## 11. Debrief

- **Your result:** totals, outcome, benchmarks, a picture of the street for each round showing both spots, prices and sales, and phase totals.
- **The opponent:** for example "Copycat: always went to your last spot and charged your last price."
- **Turning point rule:** the phase 2 round in which you earned least; if two tie, the earlier one.
- **The lesson:** "With prices fixed, sellers crowd the middle, because every step toward the centre wins customers. Once they compete on price, being side by side starts a price war. Spreading out gives each seller customers who'd rather not walk, so both can charge more."
- **Example:** "Election candidates often move toward the centre to win undecided voters, which is the phase 1 logic. Cafés, by contrast, often spread across a neighbourhood, so that each has nearby regulars and isn't forced into a price war."
- **Nash equilibrium:** "In rounds 1 to 5, with prices fixed, the only Nash equilibrium is both sellers at the middle, spot 5. From round 6, every pair of spots has its own price equilibrium (some have two, four have none). Counting the price that follows, the stable spots are three apart near the middle, such as 3 and 6, with both charging High." Then how the player compared with it, and the score of the textbook spot and price each round against the same opponent (01-app-wide.md, section 5).

## 12. Lesson check

**Question:** Why do the sellers do better apart than side by side once they can set prices?

- A. Customers prefer walking.
- B. Side by side, any price cut steals every customer, which drives prices down; apart, each has nearby customers and can charge more. ✔
- C. Prices are fixed in phase 2.
- D. The middle spot is not allowed in phase 2.

**Explanation:** "At the same spot, customers just pick the cheaper seller, so prices fall to the floor. Apart, each seller is closer to some customers than the other is, so a slightly higher price doesn't lose them."

## 13. Acceptance tests

1. Every reference value in section 4 is reproduced.
2. The price equilibrium for spots 5 and 5 is Low and Low (the lower of the two); for spots 2 and 8 it is High and High; for spots 0 and 3 there is none.
3. In phase 2, the textbook's best spot against you at 5 is 2 (2 and 8 tie; the lower spot wins the tie), earning the AI 12 and you 21 at High and High.
4. In phase 1, the textbook's best spot against you at 5 is 5.
5. The AI's spot never depends on your spot in the same step, and its price never depends on your price in the same step.
6. A reload during the price step keeps both revealed spots.
