# Game 8 · Tragedy of the commons (two users)

`id: commons` · `rulesVersion: 1`

## 1. Lesson

When two users share a resource that regrows, each one keeps all of what they take but shares the damage of a smaller stock. That pushes both to take too much, and the resource can collapse. Restraint pays only if the other side restrains too, so promises, matching and clear rules matter.

## 2. Parameters

| Parameter | Value |
| --- | --- |
| Seasons | 12, shown |
| Starting stock | 100 fish |
| Take per season | Whole number from 0 to 20, for each user |
| Regrowth | Next stock = min(100, floor(remaining × 1.25)) |
| Collapse | If the stock after regrowth is 3 or less, the fishery has collapsed and the game ends. (A stock of 3 or less can never grow back under this rounding.) |
| Messages | Optional, from a fixed list (section 3) |

## 3. Rules and turn structure

Each season:

1. **Message phase:** both players may pick one message, or none, at the same time. Messages are then shown to both. The list: "Let's each take 5", "Let's each take 10", "I'll match what you take", "I'm taking 20". Messages are not binding.
2. **Take phase:** both players choose how many fish to take, at the same time. The human commits first; the AI decides from history and this season's messages, never from the human's take.
3. **Catch:** if the two takes add up to no more than the stock, each gets what they asked for. Otherwise the stock is shared in proportion to the takes: each gets floor(stock × own take ÷ total takes), and any fish left over by rounding stay in the water.
4. **Regrowth:** remaining fish grow as in section 2. Check for collapse.

The board shows the stock, both players' catches so far, a small chart of the stock over time, and the line "If you both take 10 every season, the stock stays at 100."

## 4. Payoffs

One point per fish caught. Score: total catch over the game. Outcome against the AI: compare totals.

Reference paths (both players following the same rule, from 100):

| Both take | Each player's total | What happens |
| --- | --- | --- |
| 10 every season | 120 | Stock refills to 100 every season |
| 10 for 11 seasons, 20 in season 12 | 130 | The best joint plan within these rules |
| 20 every season | 60 | Collapse after season 3 |

## 5. Inputs

| Decision | Valid | Invalid |
| --- | --- | --- |
| Message | One of the four messages, or "No message" (default) | |
| Take | Whole number 0 to 20. A take larger than the current stock is allowed; the sharing rule applies. | Empty, decimals, negative, over 20, letters: "Enter a whole number from 0 to 20." |

## 6. Ties, timeouts and edge cases

- Both take 0: nobody catches anything; the stock still regrows.
- Stock below the total requested: shared by the rule in section 3. Example: stock 30, takes 20 and 20, each gets 15.
- Timeout in the message phase: no message. Timeout in the take phase: take 0.
- Reload: saved after the message phase and after each season. A reload during the take phase shows both messages and asks for the take again.
- Quit: saved as abandoned.

## 7. End conditions

The game ends after season 12, or as soon as the stock collapses. After a collapse the debrief says "The fishery collapsed after season {n}."

## 8. AI personalities

| Personality | Category | Message | Take |
| --- | --- | --- | --- |
| Greedy | Textbook | None | 20 every season |
| Typical fisher | Human-like | Season 1: "Let's each take 10" with probability 0.5, otherwise none. Later: none | Below |
| Sustainable | Named | "Let's each take 10" every season | 10 every season |
| Conditional | Named | "I'll match what you take" every season | Season 1: 10. Later: your take last season |
| Adaptive | Adaptive | Season 1: "Let's each take 10". Later: none | Below |

### 8.1 Typical fisher (starting values)

1. Start from a draw from a normal distribution with mean 11 and standard deviation 3 (Box-Muller on the `ai` stream), rounded to a whole number and clipped to 5 to 20.
2. Add 3 if your take last season was more than 12.
3. Add 4 in seasons 11 and 12.
4. Subtract 2 if your message this season was "Let's each take 5" or "Let's each take 10".
5. Clip to 0 to 20.

### 8.2 Adaptive

- If you have taken 10 or less in every season so far: take 10, except 20 in season 12.
- Otherwise, if the stock is below 40 and your take last season was more than 10: take 20.
- Otherwise: take your take from last season.

## 9. Benchmarks

- Textbook seat: take 20 every season, no messages.
- Typical seat: the typical fisher rules, with its own season 1 message rule.
- 400 simulations against the same AI personality.
- Par seats for the rating (01-app-wide.md, 8.4), each sending "Let's each take 10": take 10 every season; take 10, then 20 in season 12; match the AI's last take (10 in season 1); take 15 every season.
- Deterministic seats: textbook and all four par seats. No personality change was needed: the named and adaptive fishers already answer your takes by rule.

The debrief also shows the two reference totals: 120 (both take 10 throughout) and 130 (best joint plan).

## 10. Coach me content

| Line | Template |
| --- | --- |
| The textbook says | "Every extra fish you take is all yours, but the cost of a smaller stock is shared, so a selfish user takes the most allowed. If both do that, the stock collapses within a few seasons." |
| People usually | "Many people start near 10, then take more once they see the other side taking more or the stock falling." |
| So far this opponent has | "taken {list} and said {message} last season" plus "and always matched your previous take" when true |

When the stock is below 40, an extra line: "At this level the stock can't refill to 100 even if you both stop for a season."

## 11. Debrief

- **Your result:** totals, outcome, benchmarks, the two reference totals, a chart of the stock over the seasons with both catches, and the messages each side sent beside what they then took.
- **The opponent:** for example "Conditional: says it will match you, and does."
- **Turning point rule:** the first season in which either player took more than 10. If none, the first season the stock fell below 100. If neither, say "The stock stayed full all game."
- **The lesson:** "Each user keeps what they take but shares the cost of a falling stock, so the selfish logic leads both to overfish. Shared resources last when users can see what others take, match restraint with restraint, and agree on simple limits. Elinor Ostrom won a Nobel prize for showing that communities often manage this without outside control."
- **Example:** "The cod off Newfoundland were fished so hard that in 1992 Canada closed the fishery entirely. Tens of thousands of people lost work, and the stock took decades to start recovering."
- **Nash equilibrium:** "In any single season, taking the most, 20, is your best move whatever the AI takes, because fish you leave are partly caught by the AI. So both taking 20 is the Nash equilibrium of a season, and if both keep it up the fishery collapses after season 3. Taking 10 each keeps the stock at 100, but it is not an equilibrium of a season, so it needs trust." Then how the player compared with it, and the score of taking 20 every season against the same opponent (01-app-wide.md, section 5).

## 12. Lesson check

**Question:** Why do shared resources tend to be overused?

- A. Because people don't care about the future.
- B. Because each user keeps all of what they take but shares the cost of a smaller stock with others. ✔
- C. Because regrowth is always too slow to matter.
- D. Because messages are not allowed.

**Explanation:** "Taking one more fish gives you the whole fish, while the harm to the stock is split with the other user. When both reason that way, the stock shrinks faster than it can grow back."

## 13. Acceptance tests

1. Both take 20 every season: catches of 20, 20, 20, the remaining stock after season 3 is 3, the stock collapses, and each total is 60.
2. Both take 10 every season: the stock is 100 at the start of every season; each total is 120.
3. You take 20 and the AI takes 10 every season: totals 97 and 48, collapse after season 5 (stock 26 shared as 17 and 8).
4. Stock 30 with takes 20 and 20 gives 15 each.
5. Stock 4 with takes 20 and 20 gives 2 each and leaves 0, and the game ends as collapsed.
6. Inputs 21, −1, 10.5 and "" are rejected; 0 and 20 are accepted.
7. The AI's take never depends on the human's take in the same season.
