# 01 · App-wide requirements

Everything in this file applies to all sixteen games unless a game file says otherwise.

## 1. Screens and flow

```
First launch only: Welcome
        |
       Home ----------------------> Progress and history
        |                                   |
  Choose a game  ------------------->  Game detail (past games)
        |
  Setup (difficulty, mode, game options)
        |
      Play (rounds)
        |
     Debrief
        |
   Lesson check
        |
  Saved to history  -> "Play again" (same game, same settings) or "Home"
```

| Screen | Contents | Ways out |
| --- | --- | --- |
| Welcome | One paragraph on what the app does, the two modes, that all data stays on this device, an Install button when available (section 14), "Start" | Start goes to Home |
| Home | Resume card if a game is in progress, the game deck (one game card at a time, see below), Progress, Settings, update banner if waiting (section 13) | Any game card, Progress, Settings |
| Setup | Game title, rules summary (under 80 words), difficulty (Easy, Normal, Hard), mode (Play to win, Coach me), game options if the game has any, "Start game" pinned in the header beside the title, which never scrolls; the rules and choices below fit on one screen with no scrolling, folded and unfolded, and if a game ever needed more room only that part would scroll (changed 22 Dec at the owner's requests: "Try to fit in one screen, one option is to put the button up" and "Ensure the button is not part of the scrollable section") | Start, Back to Home |
| Play | Round counter, scores so far, the game board, input controls, the commit button, in Coach me the hint panel, a menu with Rules and Quit | Debrief when the game ends, Home after Quit |
| Debrief | Five parts: Your result, The opponent, Nash equilibrium, The turning point, The lesson (section 5) | Continue to lesson check |
| Lesson check | One multiple-choice question from the game's rotating pool (section 9), then the right answer and a one-paragraph explanation | Play again, Home |
| Progress | Grid of the sixteen games with status, per-game stats, history list | Game detail, Home |
| Game detail | Round-by-round record of one past game and its debrief | Back |
| Settings | Turn timer, reduce motion, animations, confirm each move, theme, install, export, import, clear all data, about (version, rules versions) | Back |

Rules for navigation:

- The Android back button and the browser back gesture move one screen back, except on Play. On Play, back opens the Quit dialog (section 7.4) instead of leaving.
- Home game deck (changed 22 Dec at the owner's request, because fourteen cards made Home too tall; his pick "One card at a time", and "Keep the stack" for the look of his reference screenshot):
  - One game card at a time, tall and rounded, nearly filling the width (up to about 34rem, centred on wide screens) and most of the height left under the header. Home fits the screen exactly and never scrolls up or down (his ask 22 Dec, "The size should be fixed"): the header, the card, the arrows and counter, the dots and the name strip are all on screen, and the card takes whatever height is left. On very short screens (under 640px tall) the name strip is hidden. The height used is the visible screen as the browser reports it, and the app does not draw under the phone's status or navigation bars, so the bottom of Home is never hidden behind them (fixed 22 Dec after the name strip showed under the Fold's navigation bar). Two more card edges show just behind it, offset a little lower and wider, so it reads as a deck.
  - The card keeps everything the tile had: its title and one-line lesson, the soft tint of its own hue, the faint line drawing filling the card behind the text, "Best rating" at Easy, Normal and Hard (one "Best" cell for the winner's curse), the status badge and "N games, last <date>". Tapping the card opens that game's setup.
  - Swipe left for the next game and right for the previous one; the card follows the finger and springs back if the swipe is short. While it is dragged, the real card it will land on (the next game when swiping left, the previous one when swiping right) shows underneath, fully drawn, and a full swipe sends the top card off that side to uncover it (his ask 22 Dec). The deck wraps from the last game to the first. Previous and Next buttons and "3 of 14" sit under the card. A tap after a swipe never opens the game.
  - Under that, one dot per game (the current one filled) and a strip of game names that scrolls sideways; tapping a dot or a name jumps to that game, and the current name is highlighted and centred in the strip, on first opening, after every move and when the screen is folded or unfolded (measured against the strip itself; fixed 22 Dec, it was off on the unfolded screen).
  - Keyboard: Left and Right arrow keys move through the deck while focus is in it; Home and End jump to the first and last game.
  - With Reduce motion on (or the system asking for it), cards change at once with no slide.
  - The last card viewed is remembered (settings.homeCard) and shown first next time Home opens, also after a game.
  - Earlier tile rules, kept for the card itself: Home tiles (changed 16 Dec at the owner's request): cards at the same width as before and two thirds as tall as they are wide (3:2, changed from square 16 Dec at his request; a card grows taller only if its text needs it), so one per row on the folded cover screen, two per row unfolded and three on wide screens. Each card shows its title and one-line lesson (no number box or arrow, removed 16 Dec at his request; the whole card is the button, with a press state); a soft background tint of its own calm hue (HUE in src/games/art.js; light tint in light mode, deep muted tint in dark mode; cards side by side differ clearly), and a faint original line drawing of the game in a darker shade of that hue, centred in the card and filling it as a background behind the text and the rating cells, which are slightly see-through; "Best rating" with the best Play to win rating at Easy, Normal and Hard (one "Best" cell for the winner's curse, which has no levels), showing a coached best marked "coached" only where no Play to win game exists at that level, and "–" where none was finished; then the status badge and "N games, last <date>". 
- Deep links are not supported. Any address inside the app's scope opens Home (or Welcome on first launch).
- Only one game can be in progress at a time. Starting a new game while one is in progress first asks: "You have an unfinished game of {title}. Abandon it and start a new one?" with "Resume it" and "Abandon and start".

## 2. Setup and modes

### 2.1 Difficulty

Difficulty decides which kind of AI opponent you face (section 3.2): Easy is the textbook opponent, Normal a well-known fixed strategy, Hard an opponent that reads your play and punishes mistakes. It never changes the rules, payoffs or hidden values of a game. The last difficulty used for each game is remembered and preselected next time. Default for a game never played: Easy.

### 2.2 Modes

| | Play to win | Coach me |
| --- | --- | --- |
| Goal | Score as high as you can | Learn while playing |
| Hints during play | None | Hint panel before every decision (section 4) |
| Opponent identity | Hidden until the debrief | Hidden, with a "Reveal opponent" button (section 4.3) |
| Debrief | Full | Full |
| Counts toward best scores | Yes | No (stored and shown separately) |

The mode is chosen on Setup and is fixed for the whole game. There is no control anywhere on Play that changes the mode. This is a settled decision, not a missing feature.

Default mode for a game never played: Coach me. After that, the last mode used for each game is preselected.

### 2.3 Game options

Some games have an option on Setup (for example mistakes on or off in the prisoner's dilemma). Options are fixed for the whole game and recorded with it. Best scores are kept separately for each option value.

## 3. The AI opponent

### 3.1 Principles

1. Every AI decision is made by a pure function: `decide(view, rng) -> move`.
2. `view` contains only what the AI is allowed to know: the public rules, the full history of executed moves, any public messages, and the AI's own private values. It never contains the human's move for the current round, the human's private values, or the human's intended move when noise changed it.
3. In simultaneous games the human commits first and the AI decides afterwards, but the AI's function is called with a view that excludes the human's committed move. A test must prove this for every game (section 20).
4. The AI never cheats, never changes personality during a game, and never takes more time to decide based on the human's choice. The reveal delay is the same every round.
5. All random draws use the game's seeded generator (section 6).

### 3.2 Personality categories and difficulty pools

Every personality belongs to one category:

| Category | Meaning |
| --- | --- |
| Textbook | Plays what standard theory recommends for a selfish, fully rational player |
| Human-like | Plays the way typical people play in experiments, using probabilities from the game file |
| Named | A well-known fixed strategy, such as tit-for-tat |
| Adaptive | Watches the human during the game and responds to their pattern |
| Retired | No longer drawn; kept only so older saved games still show the opponent's name |

| Difficulty | Pool |
| --- | --- |
| Easy | Textbook personalities only |
| Normal | Named personalities only |
| Hard | Adaptive personalities only |

Each level has its own kind of opponent, so moving up a level always means a different, harder opponent, never a random draw that may be easier. Human-like personalities are never drawn as opponents: they play too randomly for your choices to show, so they are used only for the "Typical player (simulated)" benchmark. If a game has no personality in a level's category, the pool falls back to the categories of the levels below it. Named and Adaptive personalities should react to your play without coin flips wherever the game allows, so the same play gets the same answer; a game file lists which personalities are fully deterministic.

When a game starts, one personality is drawn uniformly from the pool. If the pool has more than one personality, the personality used in the previous game of the same title and difficulty is excluded from the draw. Each game file lists its personalities with their category. A game file may state that difficulty does not apply (game 6).

### 3.3 Reveal timing and animation

The AI's move is decided and saved the moment the human commits; the reveal only paces the display, so it can never show the AI's move early, and a reload mid-reveal resumes on the next decision with the result already in place.

With Animations set to Full (section 17), the reveal is a short overlay of about 2.3 seconds:

1. **AI deciding (1,500 ms):** the human's move sits on its card on the left. The AI's card on the right is a slot-machine reel, three rows tall with the middle row marked as the pay line. The AI's possible moves spin past in order and slow down; for the last stretch the reel rocks up and down like a slot machine settling: it overshoots past the AI's move onto the next choice (about 1.5 rows), swings back past it onto the choice before (about 0.7 rows), overshoots again a little (about 0.4 rows), dips back (about 0.1 rows) and stops with the AI's actual move on the pay line. The move is already fixed before the spin starts; the rocking is presentation only. The status line above says "AI is deciding" with three pulsing dots, and the AI's card has a soft accent ring.
2. **Lock in (250 ms):** the status line changes to "Locked in", the AI's move turns bold and full size, and the AI's card border turns the accent colour with a small pulse.
3. **Result (550 ms):** each side's points from this step pop in as small chips (accent colour for a gain), with one line where it helps, such as "You matched", "Crash" or the owner's value in the winner's curse.

The reel cycles through the options in order, lands on the AI's real move after at least 14 items, and has two more items after the landing so the overshoot shows the next choice; the rows just before and after the landing show a different move where there is one. A game whose AI picks from a range spins through nearby values in order, so the near misses are the neighbouring values: the dollar auction shows Pass and bids in steps of 5 around the AI's bid (within 5 to 200), the ultimatum and bargaining games show offers in steps of 5 around the AI's offer, Hotelling shows the spots in order, and focal points shows the puzzle's choices. Tap to skip, Animations Off and reduced motion work as before (sections 3.2 and 17). The reel is built only after the commit, from the settled result.

What each game reveals: the move or message in the matrix games and the commons; the commit, then swerve or straight, in chicken; accept or reject and the AI's next offer in the ultimatum and bargaining games; the AI's bid or pass in the dollar auction; the owner's answer in the winner's curse; spots and prices in Hotelling. A step with no AI action (for example your reply to the AI's offer that ends the game) shows no reveal.

When a game starts, a card turns over to show "Your opponent" with the difficulty level and its one-line description, and stays up until the player taps or presses a key ("Tap to start"), so there is time to read it. It used to close by itself after about 1.7 seconds, too fast to read (his words 16 Dec: "too fast that I was never able to read what's in it"). It never shows the opponent's name or rule, which stay hidden until the debrief (section 4.3 for Coach me).

Tapping anywhere, or Enter, Space or Escape, skips straight to the final state. Taps during the reveal are never read as a move for the next round. The turn timer starts after the opening card. With Animations Off, or reduce motion on (the app setting or the phone's), there is no overlay: the result shows at once. The delay is the same whatever the AI chose (3.1, rule 4). CSS transitions and keyframes only, no libraries.

### 3.4 Confirm step

With Confirm each move on (section 17, the default), choosing a move does not commit it. A sheet slides up headed "You have selected **Defect**, before committing…", with the chosen option in bold (for example Cooperate, Bid 20, Spot 4, Low price), and lists what that move could lead to against each reply the AI could make, as points for you and for the AI, for example "AI cooperates: You +5 · AI 0" and "AI defects: You +1 · AI +1". Where the outcome depends on more than the next reply (a later offer, the fish stock, the next auction bid), a row says it in words, for example "Stock next season 60" or "The AI raises: the bidding goes on".

While the sheet is open, the control that opened it stays visible above the dimmed background as a highlighted copy (accent border, soft accent fill and ring), together with the selected option and the number field where the decision has them, so the player can see what triggered the sheet. The copy is not tappable, and it is removed if the screen size changes (for example when the Fold is opened or closed).

Rules:

1. The sheet shows outcomes of the chosen move only. It never says which move is better, never compares the chosen move with another move, and never names the opponent's personality. Any wording such as best move, should, safer or recommend is a defect. It is a reminder of the rules, not a hint, so Play to win stays a test.
2. Among the rows of the chosen move that give the player's own points as a number, the highest is marked "Best case" (green tag and left edge) and the lowest "Worst case" (red). Ties are all marked. With fewer than two such rows nothing is marked. When the player's points are the same in every row, the sheet says so; if the rows also give what is left for later (the commons' fish stock for next season), the cases are marked by that instead, and the sheet says it did. Rows whose outcome depends on later choices stay unmarked text, except a stated end point such as "No deal by the last offer: 0". In the dollar auction a bid lists three outcomes: the AI passes and you win, the AI raises and you stop there, and the bidding keeps going to the 200 limit, where you pay 195 for nothing. That last one is the worst case, because escalation is what the game teaches.
3. Rows cover each reply the AI can make at this step, or a few representative ones where the AI can pick any number (for example the AI taking 5, 10 or 20 fish).
4. Confirm commits in one tap and is focused, so Enter also commits. Change, tapping outside the sheet or Escape closes it with the choice kept, so the player can pick again.
5. Steps with nothing to weigh (sending a message in the commons) commit straight away with no sheet.
6. The turn timer keeps running while the sheet is open. If time runs out, the sheet closes and the timeout move is played (section 18).
7. With Confirm each move off, the first tap commits, as before.

## 4. Coach me mode

### 4.1 Hint panel

Before every decision the hint panel shows up to three short lines, each 30 words or fewer:

1. **The textbook says:** what the textbook strategy would do now and why, in one sentence.
2. **People usually:** what typical players do at this point.
3. **So far this opponent has:** a factual summary of the AI's executed moves in this game, for example "cooperated in 4 of 5 rounds and copied your last move every time". No line 3 before the AI has made a move.

Lines are generated from templates in the game file using the current state. The coach never chooses for the player and never highlights a button as the right one.

### 4.2 Hint panel placement

Below 600 px wide the panel is collapsed into a "Show hint" bar above the controls. Its open or closed state is remembered for the session. At 600 px and wider it is always open in the side pane.

### 4.3 Reveal opponent

Coach me has a "Reveal opponent" button in the Play menu. It asks for confirmation, then shows the personality's name and one-line rule for the rest of the game. The game is marked `revealed: true` in history and its debrief says the opponent was revealed in round n.

## 5. Debrief

Every debrief has the same six parts, in this order. Each game file defines the content.

1. **Your result:** the rating and grade (section 8.4) with a bar, then three numbers side by side: your score, "Best standard strategy" (the highest average among the standard strategies against this opponent; renamed from "Best possible" 16 Dec, since a player can beat it and the rating stays capped at 100%) and "Typical player (simulated)". Below them: your score against the AI's, a note on how the rating is measured, and the name of the best standard strategy. Below them, a round-by-round strip.
2. **The opponent:** the personality's name, its kind in plain words with the level (for example "Turn-taker (fixed strategy, Normal level)", "Greedy (plays by the textbook, Easy level)"; where the name already says the kind, only the level, as in "Textbook (Easy level)" and "Adaptive (Hard level)", the owner's call on 18 Dec; no level where difficulty does not apply), and its one-line rule, plus one sentence on how it played against you. The category names in 3.2 are internal and never shown.
3. **Nash equilibrium** (added 16 Dec at the owner's request): a one-line definition ("A Nash equilibrium is a set of moves where no player can do better by changing only their own move."), then the game's equilibrium in plain words, saying so where there are several or a mixed one; then how the player's moves compared with it (for example how many rounds they defected or took the maximum); then one line comparing their score with the textbook equilibrium play against the same opponent ("The textbook equilibrium play here, always defecting, would have scored about 9 against this same opponent. You scored 14, 5 more."), using the textbook seat from section 8.2 in the same units as the score shown above. When that play scores clearly below the best standard strategy against this opponent (at least 20% of the rating range and 0.5 points), and the opponent is not the Easy textbook one, the line adds why (added 16 Dec at the owner's request): "..., because it turns down the textbook offer, so the equilibrium isn't the best reply to it." Bargaining and the ultimatum game name the refused offer; other games say "it doesn't play its own equilibrium part". The text lives in src/games/equilibria.js. Equilibrium is never shown during play, in hints or on the confirm sheet, so it gives no advice before a move.
4. **The turning point:** the round chosen by the game file's turning point rule, with one or two sentences on what happened.
5. **The lesson:** two to four sentences on the idea the game teaches and one everyday or historical example from the game file. No examples from energy, oil, gas, mining, government ministries or the owner's work.
6. **For life** (added 21 Dec at the owner's request, so each game also teaches a principle for life): one life principle in two or three sentences, one everyday example ("In everyday life"), and one line on what happened in this game ("In this game", for example "Trust broke in round 3, when the AI defected. You were both cooperating again by round 5."). The text lives in src/games/for-life.js, written in our own words; the same rule on examples as part 5 applies, and the line on this game is left out when the game gives nothing to say.

Debrief text is built from templates. No text is generated at runtime by a language model.

## 6. Randomness and seeds

- Use a small, documented 32-bit generator (recommended: mulberry32).
- At game start, draw a 32-bit seed from `crypto.getRandomValues`. Store it in the game state.
- Derive three independent streams from the seed: `setup` (hidden values and game length), `ai` (AI decisions) and `noise` (mistakes and other chance events). Derive each stream's seed by mixing the game seed with a fixed constant per stream (for example XOR with `0x9E3779B9`, `0x85EBCA6B`, `0xC2B2AE35`, then one round of a hash mixer).
- All hidden values (game length, costs, company values, puzzle selection, who moves first) are drawn from `setup` at game start and stored in the game state, so they never change on reload.
- The `ai` and `noise` streams are stored as their current internal state after every saved step, so a reload continues the exact same sequence. Reloading can never be used to reroll an AI decision or a hidden value.
- Benchmark simulations (section 8) use their own seeds derived from the game seed and never touch the game's streams.

## 7. Saving, resuming and quitting

### 7.1 What is saved, and when

The in-progress game is written to storage:

- when the game starts (after Setup),
- after every resolved round,
- after every committed move in games where players move in turn (bargaining offers, auction bids, chicken commit phase),
- when the page is hidden (`visibilitychange` to hidden) or `pagehide` fires.

A move typed or selected but not committed is not saved. After a reload the input is empty.

### 7.2 Resume

On launch, if an in-progress game exists, Home shows a resume card: game title, round reached, mode, difficulty and "Resume" or "Abandon". Resuming restores the exact state, including the turn timer value (if on) reset to full for the current decision. Resumed games count normally; they are marked `resumed: true` in history.

### 7.3 Rules changed by an update

Each game has a `rulesVersion` integer. If a stored in-progress game has a different `rulesVersion` from the current code, it cannot be resumed. The resume card says "This game was started on an older version and can't be resumed" and offers only "Discard". The game is then saved to history as abandoned with reason `rules-changed`.

### 7.4 Quit

Quit is in the Play menu, and is also opened by the back button on Play. The dialog says "Quit this game? It will be saved as abandoned." with "Keep playing" and "Quit". Abandoned games are stored in history with the rounds played, are shown in the history list with an "Abandoned" label, and are excluded from best scores, averages and progress status.

### 7.5 Two windows

The app uses a `BroadcastChannel` named `gtt` (with a `storage` event fallback). If a second window or tab opens while another is active, the newer one shows "The trainer is open in another window" with "Use it here". Choosing "Use it here" tells the other window to switch to the same notice. Only the window that holds control can write the in-progress game.

## 8. Scoring and benchmarks

### 8.1 Your score

Each game file defines how points are earned. The final score is stored to one decimal place.

### 8.2 Benchmarks

At the end of a game the app computes two benchmark scores by simulation:

- **Textbook player:** the game file's textbook strategy plays in the human's seat.
- **Typical player (simulated):** the game file's human-like model plays in the human's seat.

For each benchmark, run 400 simulated games against the same AI personality, with the same hidden values and the same game length as the real game. Each simulation uses its own seed derived from the game seed and the simulation index. The benchmark is the mean score, to one decimal place. In games where nothing is random once both strategies and hidden values are fixed, one simulation is enough and gives the same result.

Performance budget: all benchmarks together (section 8.4 adds the par seats and the coin-flip seat) must finish in under 1 second on the target phone, behind a short "Finishing" message. If a game cannot meet that, it may use 200 simulations, and its game file must say so.

The debrief labels the typical player as simulated, because the human-like models are built from published averages and starting values, not from data about this player.

### 8.3 Best scores and averages

Per game, per mode and per option value: games played, games completed, best rating, average rating, best score, average score, and average score minus textbook benchmark. Abandoned games count in "games played" only.

### 8.4 Rating and grade

Winning against the AI's total is a poor measure: in several games (the prisoner's dilemma against tit-for-tat, for example) the best play can only tie, and the result is mostly luck. So every game is rated by how well you did against the best you could have done against this opponent.

- **Standard strategies:** the textbook seat, the typical seat, the game file's list of par seats (simple, well-known ways to play the game), and a coin-flip seat that picks uniformly among the legal answers (in a number input with a Pass button, Pass or the smallest number with equal chance).
- Each is simulated against the same personality on the same hidden deal, as in section 8.2. Deterministic pairings (a deterministic seat against a deterministic personality, with no mistakes option) need one simulation.
- **Best standard strategy** (labelled so in the debrief, formerly "Best possible") is the highest mean among the textbook, typical and par seats. **Worst** is the lowest mean of all of them, the coin-flip seat included.
- **Rating** = (your score − worst) ÷ (best − worst), as a whole percentage, clamped to 0 to 100. If best and worst are equal, the rating is 100 when you reach it and 0 otherwise.
- **Grade:** 90 or more Excellent, 70 or more Good, 40 or more Fair, otherwise Poor.
- A game file may rate on another measure than the score (game 6 rates on expected points, so the luck of the hidden values does not decide the rating). The debrief then says so.

The won, drew or lost result against the AI is still shown, as a line under the rating.

## 9. Lesson checks and progress

- Each game has a pool of lesson checks in its own data file, src/games/<id>/lesson-checks.js: a question, four options, the index of the one right option and an explanation of at most 60 words. Target 50 distinct questions per game, never fewer than 10 (his words 16 Dec: "Make it 50", "10 is lowest"). Questions use general, everyday examples only, and no two are worded the same.
- One question is asked after each completed game. Questions rotate: none repeats until every question in that game's pool has been asked, and a new cycle never starts with the question just asked. The question shown is saved with the game, so leaving and coming back shows the same one. Games saved before pools existed count as question 1.
- Option order is shuffled using the game seed.
- The player answers once per game. The answer and whether it was right are saved with the game. There is no retry inside the same game.
- Progress status for each game: "Not played", "Played" (at least one completed game), "Lesson passed" (lesson check answered correctly at least once).

## 10. Storage

### 10.1 Location and format

All data is in `localStorage` under one key, `gtt.v1`, as JSON. On first launch the app calls `navigator.storage.persist()` once and records the result; it does not ask again and works the same if persistence is refused.

```json
{
  "schemaVersion": 1,
  "createdAt": "2026-12-15T10:00:00.000Z",
  "settings": {
    "turnTimer": false,
    "reduceMotion": "system",
    "animations": "full",
    "confirmMoves": "on",
    "theme": "system",
    "lastSetup": { "prisoners-dilemma": { "difficulty": "easy", "mode": "coach", "options": {} } }
  },
  "inProgress": null,
  "history": [],
  "lastPersonality": { "prisoners-dilemma:easy": "tit-for-tat" }
}
```

A history entry:

```json
{
  "id": "uuid",
  "gameId": "prisoners-dilemma",
  "rulesVersion": 1,
  "appVersion": "1.0.0",
  "startedAt": "ISO time",
  "endedAt": "ISO time",
  "status": "completed | abandoned",
  "abandonReason": "quit | rules-changed | null",
  "mode": "win | coach",
  "difficulty": "easy | normal | hard",
  "options": {},
  "seed": 123456789,
  "personality": "tit-for-tat",
  "hidden": {},
  "rounds": [],
  "score": { "you": 0, "ai": 0 },
  "benchmarks": { "textbook": 0, "typical": 0 },
  "revealed": false,
  "resumed": false,
  "lessonCheck": { "answered": "B", "correct": true }
}
```

Times are stored in UTC and shown in the device's local time.

### 10.2 Limits

- Keep at most 500 games in history. When a new game would make 501, delete the oldest abandoned game first, then the oldest completed game. Best scores and averages are recomputed from what remains.
- If a write fails with a quota error, keep the game in memory, show "Storage is full. Export a backup, then clear old games." with "Export now", and retry the write after the next round. The game itself carries on.

### 10.3 Corrupt or unreadable data

If `gtt.v1` fails to parse or fails validation, the app copies the raw text to `gtt.corrupt.<timestamp>`, starts with empty data, and shows a one-time notice: "Your saved data couldn't be read. A copy was kept so it can be recovered from a backup." If `schemaVersion` is higher than the app knows, the app shows "Your data was saved by a newer version. Reload to update." and does not write anything.

## 11. Export, import and clear

### 11.1 Export

Settings > Export backup downloads `game-theory-trainer-backup-YYYY-MM-DD.json` containing the full `gtt.v1` object. If the Web Share API supports files, a "Share backup" option is also offered.

### 11.2 Import

Settings > Import backup opens a file picker for `.json`.

- The file must parse, have `schemaVersion` the app knows, and pass validation of every history entry. If anything fails, nothing is changed and the app says what was wrong in one sentence.
- History is merged by `id`. Entries already present are skipped. The 500 limit applies after merging.
- Settings and the in-progress game from the file are ignored.
- The app reports "Imported n games, skipped m already here."

### 11.3 Clear all data

Settings > Clear all data:

1. First dialog: "Delete all games, progress and settings on this device? Export a backup first if you want to keep them." with "Export first", "Cancel" and "Continue".
2. Second dialog: "This can't be undone." with "Cancel" and "Delete everything".

Clearing removes `gtt.v1` and any `gtt.corrupt.*` keys. It does not remove the offline cache, so the app still works offline. After clearing, the app shows Welcome.

### 11.4 Data loss outside the app

Uninstalling the Android app or clearing Chrome's site data can delete all saved games. Welcome and Settings both say: "Your games are saved only on this device. Export a backup from time to time."

## 12. First launch

- Shows Welcome. Nothing else is written until the player taps Start, except the `persist()` call.
- If storage is not available at all (for example a private window that blocks it), the app still runs, shows "Games won't be saved in this window" on Home, and keeps state in memory only.

## 13. Offline use and updates

- A service worker caches every file the app needs on install: HTML, CSS, JavaScript modules, fonts, icons and the manifest. No file is loaded from another domain. No web fonts from external services.
- Strategy: cache first for app files, with the cache name including the app version (for example `gtt-1.0.0`).
- After the first successful load the app works with no network at all, including first launch of the installed app in airplane mode.
- When a new version is found, the new service worker installs in the background and waits. Home shows a banner "An update is ready" with "Update now". The banner never appears on Setup, Play, Debrief or Lesson check. Tapping it activates the new version and reloads at Home. If the player never taps it, the update applies the next time all app windows are closed and the app is opened again.
- Old caches are deleted when the new service worker activates.
- Saving is made sturdier (21 Dec, after the owner found the app stopped in flight mode): each file is fetched with one retry, a version takes over only once every file is saved, any app file fetched online is also kept, cache lookups ignore query strings and Vary headers, redirected copies are stored plain so they can answer a page load, and a page load with no network always falls back to the saved app.
- Settings has an "Offline use" line that says whether the app is saved on this device: "Ready to use offline: all N app files are saved", "Saving for offline use: A of N saved", or "Not saved for offline use yet. Open the app once with a connection".
- If the very first load fails part way (no network), the app shows "The app needs one connection to finish setting up" and retries when the connection returns.

## 14. Installing on Android

- `manifest.webmanifest` with: `name` "The Game Theory", `short_name` "The Game Theory" (renamed from "Game Theory Trainer" at the owner's ask, 18 Dec), `start_url` "./", `scope` "./", `display` "standalone", `orientation` omitted (the app follows the device), `background_color` and `theme_color` matching the light theme, icons at 192 and 512 px, and a 512 px maskable icon.
- Every path in the app, the manifest and the service worker is relative, because GitHub Pages serves the site from a subpath such as `https://<user>.github.io/<repo>/`.
- If the browser fires `beforeinstallprompt`, the app stores the event and shows an "Install app" button on Welcome and in Settings. Tapping it calls `prompt()`. After `appinstalled`, the button disappears.
- If the event never fires (other browsers, or Chrome decided not to offer it), Settings shows instructions instead: "In Chrome, open the menu (three dots) and choose Add to home screen or Install app."
- When the app is already running installed (`display-mode: standalone`), no install button or instructions are shown.
- The installed app shows the name and icon on the Android home screen and in the app switcher, and opens without the browser's address bar.
- Logo (owner's pick, 18 Dec): a 2 by 2 grid of rounded blocks, three light blue (#7db8ee) and the bottom right one orange (#f28a2e) with a soft shadow to the bottom right. The shadow is black at 30% in light mode and light grey (#a0a6b2) at 80% in dark mode so it still shows. The same mark is used in the header, the welcome screen and the app icons (white rounded square; the maskable icon keeps the mark inside the safe area). Icon files carry a version in their name (icon-192-v2.png and so on); when the icon design changes, give the files new names so an installed app notices the change.

## 15. Layout and screen sizes

### 15.1 Target devices

Primary: Samsung Galaxy Z Fold (folded cover screen and unfolded inner screen). Secondary: any phone, tablet or laptop browser.

### 15.2 Breakpoints

| Viewport width | Layout |
| --- | --- |
| Under 600 CSS px | One column: status bar, board, controls; hint panel collapsible; debrief parts stacked |
| 600 CSS px and wider | Two panes: board and controls on the left (about 60%), hint panel or round history on the right |

The app must work at every width from 320 to 1920 CSS px and every height from 560 CSS px up. Content may scroll vertically on short screens; the commit button must always be reachable without horizontal scrolling.

Test sizes (likely close to the Fold, but measure on the real phone during testing): 360 x 780 and 412 x 915 for the folded cover screen, 700 x 840 and 840 x 700 for the unfolded inner screen in each orientation, plus 320 x 568 and 1280 x 800.

### 15.3 Folding, unfolding, rotation and split screen

- Folding, unfolding, rotating and resizing a split-screen window are all treated as a viewport resize. The app never reloads on resize.
- The game state, the current screen, any value typed but not committed, the scroll position of the history list and open dialogs are all kept through a resize.
- The layout switches between one and two panes as the width crosses 600 px, with no animation if reduce motion is on.
- Half-folded (Flex) posture needs no special layout; the app uses the viewport it is given.
- The app respects safe-area insets (`env(safe-area-inset-*)`) so nothing sits under the camera cut-out or the gesture bar.

## 16. Accessibility and readability

- Tap targets at least 44 x 44 CSS px, with at least 8 px between neighbouring targets.
- Text at least 16 px for body copy; the app still works with the system font size at 200%.
- Colour is never the only signal: every outcome also has a word or icon (for example "Crash" with an icon, not only red).
- Outcome tables (chicken, prisoner's dilemma, stag hunt) colour every cell by one rule, taking the first that fits: the outcome worst for you is dark red; you get more than the AI is green; the AI gets more than you is light red; even is blue (owner's call, 18 Dec). Under each table a key names only the colours that table uses, and each cell carries the same word for screen readers. Every box in the table is the same size, folded and unfolded. There is no "Safest move" tag (removed at the owner's ask, 18 Dec). The last round's cell keeps its outline on top of its colour.
- Contrast meets WCAG AA in both light and dark themes.
- All controls have accessible names. Round results are announced through an `aria-live="polite"` region.
- Reduce motion: follows the system setting by default and can be forced on in Settings.

## 17. Settings

| Setting | Values | Default |
| --- | --- | --- |
| Turn timer | Off, On | Off |
| Reduce motion | Follow system, On | Follow system |
| Animations | Full, Off (section 3.3) | Full |
| Confirm each move | On, Off (section 3.4) | On |
| Theme | Follow system, Light, Dark | Follow system |
| Install app | Button or instructions (section 14) | |
| Export backup, Import backup, Clear all data | Section 11 | |
| About | App version, each game's rules version, link-free text saying the app is open source | |

## 18. Turn timer

- When on, each decision has 15 seconds unless the game file sets another length (the dollar auction uses 10 seconds).
- The timer is a visible countdown bar and number. At 5 seconds left it says "5 seconds left" through the live region.
- On timeout, the game file's timeout move is committed for the player, and the round record marks it `timedOut: true`.
- The timer pauses only when the page is hidden or a dialog is open. It does not pause while the hint panel is open. It restarts at full length after a reload.
- Turning the timer on or off in Settings takes effect from the next game.

## 19. Input rules that apply to every game

- Whole numbers only. Inputs use a stepper (minus and plus buttons) and a numeric text field with `inputmode="numeric"`. Under the confirm sheet, the highlighted copy of the number box keeps the value large, bold and centred, with a light frame (fixed 16 Dec).
- An empty number box is not an error (owner's ask, 16 Dec, after a red "Enter a whole number" showed before he had typed anything). While the box is empty, its allowed range shows as a plain grey note and Lock in stays off. The red warning shows only once something invalid is typed.
- The number row (minus, box, plus) spans the full width of the action button under it: the box stretches and the buttons are 64 px wide (owner's ask, 16 Dec).
- Each game shows its round history once, under "Rounds so far" (side panel when wide, below the board when narrow, in both modes); a game's board never repeats it (fixed 16 Dec: bargaining and the winner's curse showed it twice).
- Every game lists its rounds the same way, in play and in the debrief: a table read top to bottom, one row per round, with a Round column first. No game uses a sideways strip of round boxes (owner's ask 18 Dec: Chicken's strip scrolled sideways and its boxes sat at uneven heights). Tables must fit their panel without scrolling sideways, including the narrow Rounds so far panel beside the board on an unfolded screen: cell text stays short and that panel uses tighter cell padding.
- Empty input, decimals, negative numbers, letters, and numbers outside the allowed range disable the commit button and show one line under the field saying the allowed range, for example "Enter a whole number from 0 to 100."
- Leading zeros are accepted and removed ("007" becomes 7). Spaces around the number are ignored. Pasted text follows the same rules.
- The commit button is disabled as soon as it is tapped and stays disabled until the next decision, so a double tap can never commit twice.
- The AI's move is never shown before the player commits, in any layout or state.

## 20. Engineering recommendations and tests

These are recommendations, not decisions. The owner decides when the build prompts are written.

### 20.1 Stack

- Plain HTML, CSS and JavaScript ES modules with no build step, so GitHub Pages can serve the repository directly.
- No runtime dependencies. Tests may use Node's built-in test runner (`node --test`) and, for layout checks, Playwright.

### 20.2 Repository layout

```
/index.html
/manifest.webmanifest
/sw.js
/icons/
/src/app/          screens, router, storage, timer, layout
/src/lib/rng.js    seeded generator and stream derivation
/src/strings/en.js every piece of user-facing text
/src/games/<id>/rules.js    setup, validation, resolution, scoring
/src/games/<id>/ai.js       personalities
/src/games/<id>/content.js  hints, debrief templates
/src/games/<id>/lesson-checks.js  lesson-check question pool
/tests/
/docs/prd/         these requirement files
```

### 20.3 Game module interface

Every game exports one object with this shape, so the app shell stays the same for all sixteen:

```js
export default {
  id, title, rulesVersion,
  options,                                 // Setup options, if any
  setup(setupRng, options) -> hidden,      // all hidden values for the game
  initialState(hidden, options) -> state,
  currentDecision(state) -> { who, kind, inputSpec },
  validate(state, input) -> { ok, message },
  aiView(state) -> view,                   // what the AI may see
  personalities: { [id]: { category, name, rule, decide(view, aiRng) } },
  apply(state, move, noiseRng) -> state,   // pure
  isOver(state) -> boolean,
  score(state) -> { you, ai, outcome },
  textbookSeat(view, rng) -> move,         // for benchmarks
  typicalSeat(view, rng) -> move,          // for benchmarks
  parSeats: { [id]: (view, rng) -> move }, // standard strategies for the rating (8.4)
  deterministicSeats, deterministicPersonalities, // ids needing one simulation
  ratingScore(state) -> number,            // optional: rate on this instead of score.you
  reveal(before, after) -> { you, ai, aiName?, options, then? } | null, // what the reveal shows (3.3)
  preview(state, move) -> { title, rows: [{ when, you?, ai?, text?, after? }], note? } | null, // the confirm sheet (3.4)
  timeoutMove(state) -> move,
  hints(state) -> string[],
  turningPoint(state) -> { round, text },
  debrief(state, benchmarks) -> {...},
  lessonCheck: { question, options, correct, explanation }
}
```

### 20.4 Tests every game must pass

1. Payoff and scoring tables match the game file exactly.
2. With a fixed seed, `setup` returns the same hidden values every time.
3. `aiView` for the current round never contains the human's current move or private values.
4. Every personality's `decide` is deterministic for a given view and generator state.
5. A game saved after any step and reloaded produces the same remaining AI moves as an uninterrupted game with the same human moves.
6. Every invalid input listed in the game file is rejected with the right message, and every boundary value listed as valid is accepted.
7. End conditions trigger exactly as stated, including the earliest and latest possible end.
8. Benchmarks finish within the time budget.
10. Each difficulty draws only its own category; for every opponent, the best standard strategy scores clearly above the worst, so your choices move the rating.
11. Personalities the game file lists as deterministic give the same result for the same play whatever the seed.
12. reveal(before, after) is null when nothing changed and names the AI's move only from settled records after the commit.
13. preview(state, move) never changes the state, gives every row a number or a sentence, and contains no advice words (best, should, recommend, better, worse, optimal, safest, wise). Across a game, some sheet marks both a best and a worst case.
9. The game file's own acceptance tests.

### 20.5 App acceptance criteria

1. Installs from Chrome on the Fold, opens standalone, and plays every game in airplane mode.
2. Folding or unfolding mid-round keeps the round, the typed value and the screen.
3. Killing the app mid-game and reopening it offers Resume, and resuming continues correctly.
4. Export, Clear all data, then Import restores the same history and progress.
5. No network request leaves the device after the first load (checked in Chrome DevTools).
6. No text anywhere mentions energy, oil, gas, mining, ministries or the owner's work.

## 21. Build order (recommended)

1. App shell, storage, seeds, Settings, install and offline, plus game 1 (prisoner's dilemma) end to end.
2. Games 7 (stag hunt), 4 (chicken) and 3 (ultimatum).
3. Games 5 (dollar auction) and 2 (Rubinstein bargaining).
4. Games 6 (winner's curse), 8 (commons), 9 (focal points) and 10 (Hotelling).
5. Progress screen, lesson checks across all games, layout polish on the real Fold, tuning of human-like starting values.
