# Game 13 · Trade, don't split

`id: trade-dont-split` · `rulesVersion: 1`

## 1. Lesson

Integrative bargaining (logrolling). When two sides care about different things, splitting everything down the middle wastes value. Each side should get whole the things it cares about most, in exchange for things it cares about less.

## 2. Parameters

| Parameter | Value |
| --- | --- |
| Items | Water rights, Grazing land, Market days |
| Your values | one item 9, one item 3, 4 or 5, one item 1; which is which is drawn per game |
| AI's values | hidden; its 9 is your 1 item, its 1 is your 9 item, and its own middle value is 3, 4 or 5 |
| Proposals | at most 6; you make proposals 1, 3 and 5, the AI makes 2, 4 and 6 |
| Walk-away value | 3 each if no proposal is accepted |

## 3. Rules and turn structure

A proposal gives each item to you, to the AI, or splits it in half. On your turn you choose an owner for each item, one at a time, and the AI accepts or rejects. On the AI's turn it proposes and you accept or reject. The first accepted proposal is the deal and ends the game.

## 4. Payoffs

You score the sum of your values for what you get: a whole item counts in full, a split item half. Same for the AI with its values. No deal: 3 each.

Score outcome against the AI: compare totals. With values 9, m, 1 against 1, m', 9, splitting everything gives each side half its total (6.5 to 7.5), while the trade (your 9 to you, its 9 to it, the middle split) gives each side 9 + half the middle (10.5 to 11.5).

Theory notes for the debrief: trading whole items across priorities leaves both sides better off than an even split; the deal wastes nothing when each item goes to the side that values it more.

## 5. Inputs

| Input | Valid |
| --- | --- |
| Item owner (your proposal) | You / Split / AI, one item at a time |
| Answer | Accept / Reject |

## 6. Ties, timeouts and edge cases

- Timeout: Split while proposing, Reject while answering.
- Reload: saved after every proposal and answer.

## 7. End conditions

The game ends when a proposal is accepted, or after proposal 6 with the walk-away value.

## 8. AI personalities

| Personality | Category | Rule |
| --- | --- | --- |
| Even splitter | Textbook | Proposes splitting every item. Accepts any proposal worth at least as much to it as an even split |
| Hard bargainer | Named | Asks for its top and middle items and gives you only its least wanted one. Accepts only if it gets at least 80% of its total at proposal 1, 70% at proposal 3, 60% at proposal 5 |
| Reader | Adaptive | Reads your last proposal. If you asked for everything, it offers you only its least wanted item. Otherwise it offers you the items you asked for except the one it values most, and shares what you shared. Accepts at least 70% of its total, 60% from proposal 5 |

No randomness in any personality.

## 9. Benchmarks

- Textbook seat: ask for your top and middle items, give the AI your bottom item (its top); accept anything at least as good as an even split.
- Typical seat: opens by splitting everything, then the fair trade (0.7) or the textbook proposal (0.3); accepts anything at least as good as an even split.
- Par seats: split everything; fair trade (your top to you, its top to it, middle split); ask for everything; hold out (textbook proposal, refuse less until the last proposal).
- Deterministic seats and personalities: all except the typical seat.
- Checked: textbook is best against the Even splitter and the Reader; holding out is best against the Hard bargainer.

## 10. Coach me content

| Line | Template |
| --- | --- |
| The textbook says | "Splitting everything gives you {half}. Your {bottom} is worth only 1 to you, so giving it away whole costs little if it matters more to the AI. Ask for your {top} (9) and {middle} ({m}), and give the AI the {bottom}." |
| People usually | "Most people open by splitting every item down the middle, because it feels fair, and leave value on the table." |
| So far this opponent has | what it has proposed and accepted or refused |

## 11. Debrief

- **Your result:** totals, outcome, rating, the proposal table (By as "number. who", Water, Land, Market, Result as "Yes or No, worth to you") with a key line under it, and a values table showing both sides' values once the game is over.
- **Turning point rule:** the accepted proposal; else the last proposal.
- **The lesson:** section 1.
- **Example:** the orange: one child wanted the juice, the other the peel.
- **Nash equilibrium:** section 4's theory notes, how your deal compared with an even split, and the textbook seat's score, with the reason when it is low ("it turns down that proposal early on and holds out for more").
- **For life:** trade across issues, with a line on this game.

## 12. Lesson check

A pool of 50 questions in `src/games/trade-dont-split/lesson-checks.js`. Topics: why splitting wastes value, logrolling, revealing priorities, walk-away value, deadlines, everyday cases (holidays, neighbours, job offers, dividing a shop).

## 13. Acceptance tests

1. The AI's values mirror yours: its 9 is your 1 item and its 1 is your 9 item; middles are 3 to 5.
2. Worth of a proposal: whole items in full, split items half.
3. Even splitter accepts the textbook proposal; Hard bargainer refuses it at proposal 1 and accepts it at proposal 5.
4. No deal after 6 proposals scores 3 each.
5. Replaying the same moves gives the same result.
