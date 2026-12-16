# Game 9 · Focal points

`id: focal-points` · `rulesVersion: 1`

## 1. Lesson

When two people must match without talking, they do far better than chance by picking the answer that stands out: the first, the round number, the famous place. Thomas Schelling called these focal points. The skill is to ask not "what do I like?" but "what will we both expect each other to pick?"

## 2. Parameters

| Parameter | Value |
| --- | --- |
| Puzzles per game | 10, drawn from the bank of 20 below without repeats |
| Points per match | 10 for each player |
| Puzzle selection | Prefer puzzles not seen in the player's last 2 games of this title; fill from the rest if needed. Drawn at setup from the `setup` stream. |

## 3. Rules and turn structure

Each puzzle:

1. Both players see the same prompt and options: "You and the AI each pick one. You both score 10 if you pick the same."
2. Both pick at the same time. The human commits first; the AI decides from history only.
3. Both picks are revealed. A match scores 10 each; otherwise 0.

Options are shown in the order listed in the bank, never shuffled, because order is part of what makes an option stand out. The grid puzzle is shown as a 3 by 3 grid.

## 4. Payoffs

| Event | You | AI |
| --- | --- | --- |
| Match | 10 | 10 |
| No match | 0 | 0 |

Score: sum over 10 puzzles (0 to 100). Because both players always score the same, the outcome against the AI is "not comparable"; the debrief shows the match count instead.

## 5. Puzzle bank

Each puzzle lists its options and the AI's ranking, best first. Every ranking is a starting guess to check with real players and adjust; none is a research result except where noted.

| # | Prompt | Options (display order) | AI ranking |
| --- | --- | --- | --- |
| 1 | Heads or tails? | Heads, Tails | Heads, Tails (Schelling found most people pick heads) |
| 2 | Pick a whole number from 1 to 100. | Free entry, 1 to 100 | 1, 100, 7, 10, 50 |
| 3 | You must meet in New York, place not agreed. Where? | Grand Central Terminal, Times Square, Empire State Building, Central Park, Statue of Liberty, Brooklyn Bridge | Grand Central Terminal (Schelling's classic answer), Times Square, Empire State Building |
| 4 | Same meeting in New York. What time? | 9:00, 12:00 noon, 15:00, 18:00, 20:00 | 12:00 noon (Schelling's classic answer), 9:00, 18:00 |
| 5 | You must meet in Muscat, place not agreed. Where? | Sultan Qaboos Grand Mosque, Royal Opera House Muscat, Muttrah Corniche, Qurum Beach, Muscat City Centre mall, Al Mouj Marina | Sultan Qaboos Grand Mosque, Royal Opera House Muscat, Muttrah Corniche |
| 6 | Split 10 coins. Each of you claims some. If your claims add up to exactly 10, you both score. | Free entry, 0 to 10 | 5, 4, 6 |
| 7 | Pick a colour. | Red, Blue, Green, Yellow, Black, White | Red, Blue, Green |
| 8 | Pick a letter. | A, B, M, X, Z | A, Z, X |
| 9 | Pick a day of the week. | Monday, Wednesday, Friday, Saturday, Sunday | Monday, Sunday, Friday |
| 10 | Pick a month. | January, April, June, September, December | January, December, June |
| 11 | Pick a card suit. | Hearts, Spades, Diamonds, Clubs | Hearts, Spades, Diamonds |
| 12 | Pick a shape. | Circle, Square, Triangle, Star, Hexagon | Circle, Square, Triangle |
| 13 | Pick a number from this list. | 7, 13, 99, 100, 261, 555 | 100, 7, 13 |
| 14 | You must meet in Paris. Where? | Eiffel Tower, Louvre, Notre-Dame, Arc de Triomphe, Sacré-Cœur | Eiffel Tower, Louvre, Arc de Triomphe |
| 15 | You must meet in London. Where? | Big Ben, Trafalgar Square, London Eye, Tower Bridge, Piccadilly Circus | Big Ben, Trafalgar Square, London Eye |
| 16 | Pick a round number. | 10, 50, 100, 1,000 | 100, 10, 1,000 |
| 17 | Pick a word. | Tree, House, Sun, Car, Book | Sun, Tree, House |
| 18 | Pick a fruit. | Apple, Banana, Orange, Mango, Grapes | Apple, Banana, Orange |
| 19 | Pick a square on the grid. | Nine squares: top-left, top, top-right, left, centre, right, bottom-left, bottom, bottom-right | Top-left, Centre, Top-right (Schelling found top-left most common) |
| 20 | Pick a time to phone each other. | 9:00, 12:00, 17:00, 20:00 | 12:00, 9:00, 20:00 |

The Schelling notes are as widely reported from his book The Strategy of Conflict (1960), not checked against the book itself; the exact shares he reported are not used.

### 5.1 Matching rules

- Option puzzles: match when both pick the same option.
- Puzzle 2 (number): match when both enter the same whole number.
- Puzzle 6 (coins): match when the two claims add up to exactly 10. The AI's ranking lists the claim it makes. A claim of 5 matches a claim of 5; a claim of 4 matches 6.

## 6. Inputs

| Puzzle type | Valid | Invalid |
| --- | --- | --- |
| Options | Tap one option, then "Lock in" | |
| Number (puzzle 2) | Whole number 1 to 100 | Empty, decimals, 0, negative, over 100, letters: "Enter a whole number from 1 to 100." |
| Coins (puzzle 6) | Whole number 0 to 10 | Empty, decimals, negative, over 10, letters: "Enter a whole number from 0 to 10." |

## 7. Ties, timeouts and edge cases

- Timeout: no pick; the puzzle scores 0 for both and is marked `timedOut: true`.
- Reload: saved after every puzzle. The ten puzzles chosen at setup do not change on reload.
- Quit: saved as abandoned.

## 8. End conditions

The game ends after puzzle 10.

## 9. AI personalities

"Rank r" means the r-th option in the puzzle's AI ranking.

| Personality | Category | Rule |
| --- | --- | --- |
| Obvious | Textbook | Rank 1 every time |
| Typical player | Human-like | Rank 1, 2 or 3 with probabilities 0.60, 0.25, 0.15 |
| Second-guesser | Named | Rank 2 every time |
| Random | Retired | No longer drawn as an opponent: matching a coin-flip partner is luck, not judgment. Kept so older saved games still show its name |
| Adaptive | Adaptive | Thinks one step past the obvious: picks rank 2, and switches to rank 1 only once you have picked rank 1 at least twice more often than rank 2 so far. To match it you have to work out how it thinks |

For a puzzle with only two options, rank 3 means rank 2.

## 10. Benchmarks

- Textbook seat: rank 1 every time.
- Typical seat: the typical player rule.
- Same ten puzzles, same AI personality; 400 simulations.
- Par seats for the rating (01-app-wide.md, 8.4): always rank 2; follow the AI's last pick's rank (rank 1 in puzzle 1); rank 1 first, then follow the AI.
- Deterministic seats: textbook and all three par seats. Deterministic personalities: obvious, second-guesser, adaptive.

## 11. Coach me content

| Line | Template |
| --- | --- |
| The textbook says | "There's no single right answer in the rules. Pick what stands out, the option you'd expect the other side to expect you to pick." |
| People usually | "Most people go for the first, the most famous or the roundest option." |
| So far this opponent has | "matched you {m} of {n} times; when you missed, it picked {pattern}" |

## 12. Debrief

- **Your result:** score, match count out of 10, benchmarks, and a list of the ten puzzles with both picks.
- **The opponent:** for example "Second-guesser: always picked the second most obvious answer."
- **Turning point rule:** the first puzzle you missed. If you matched all ten, say "You matched every puzzle."
- **The lesson:** "Without talking, people still coordinate far better than chance, by picking what stands out to both: the first, the roundest, the most famous. Good coordinators ask what the other person will expect them to pick, not what they like best."
- **Example:** "Friends who lose each other in a crowded mall often find each other at the main entrance or the information desk, without having agreed on it."
- **Nash equilibrium:** "Every pair of matching picks is a Nash equilibrium: once you match, neither of you wants to switch. With so many equilibria, the hard part is choosing which one, and a focal point is the one that stands out to both of you." Then how the player compared with it, and the score of always picking the most obvious answer against the same opponent (01-app-wide.md, section 5).

## 13. Lesson check

**Question:** You must meet a friend in a big city, with no way to talk. What's the best way to choose where to go?

- A. Go to your own favourite spot.
- B. Pick the place you both would expect each other to pick, such as the most famous landmark. ✔
- C. Pick a random place.
- D. Stay home.

**Explanation:** "Coordination works through shared expectations. The famous landmark wins not because it's best, but because each of you expects the other to think of it."

## 14. Acceptance tests

1. Coins: claims 4 and 6 match; 5 and 5 match; 5 and 6 do not.
2. Number puzzle: the Obvious AI enters 1.
3. Ten different puzzles are drawn per game, and a reload keeps the same ten in the same order.
4. Option order on screen matches the bank exactly.
5. Inputs 0, 101, 2.5 and "" are rejected for puzzle 2; 1 and 100 are accepted. Inputs 11 and −1 are rejected for puzzle 6; 0 and 10 are accepted.
6. Over 100,000 simulated picks the typical player picks rank 1 0.60 ± 0.005 of the time.
