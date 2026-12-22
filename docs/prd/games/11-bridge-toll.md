# Game 11 · Bridge toll

`id: bridge-toll` · `rulesVersion: 1`

## 1. Lesson

The hold-up problem. Once you have paid for something only the other side can use, they can squeeze you. A promise to be fair is worth little if breaking it pays them more when the moment comes. Fix the terms before you commit, and be ready to walk away; a credible deal is worth paying for.

## 2. Parameters

| Parameter | Value |
| --- | --- |
| Bridges | 6, shown |
| Building cost | 2, paid by you |
| Fee for a signed toll deal | 0.5, paid by you whether or not the AI signs |
| Fair toll | you gain 3, the AI gains 3 |
| Greedy toll | you gain 0, the AI gains 5 |

## 3. Rules and turn structure

Each bridge has up to four steps:

1. **Plan (you):** Build now, Ask for a signed toll deal first, or Don't build.
2. **Answer (AI, only after an ask):** Sign or Refuse. A signed deal fixes the fair toll for this bridge.
3. **Build (you, only after an answer):** Build or Don't build.
4. **Toll (AI, only if built):** Fair or Greedy. Under a signed deal the toll is always fair.

The AI decides from history and the current bridge only.

## 4. Payoffs

Per bridge, (you, AI):

| What happened | You | AI |
| --- | --- | --- |
| Not built, no deal asked | 0 | 0 |
| Not built after asking | −0.5 | 0 |
| Built, fair toll | 1 | 3 |
| Built, greedy toll | −2 | 5 |
| Built under a signed deal | 0.5 | 3 |

Score: sum over 6 bridges. The outcome against the AI is shown as not applicable (the AI always earns more when a bridge is built); the rating carries the result.

Theory notes for the debrief: work back from the toll. Once a bridge stands, greedy pays the owner 5 instead of 3, so without a deal it charges greedy, and you should not build on a promise. A signed deal still pays the owner 3 instead of 0, so it signs, and you build. Subgame perfect play: ask, then build only if signed (0.5 per bridge, 3 in all against an owner who signs).

## 5. Inputs

| Input | Valid |
| --- | --- |
| Plan | Build now / Ask for a deal / Don't build buttons |
| Build after an answer | Build / Don't build buttons |

## 6. Ties, timeouts and edge cases

- Timeout: Don't build.
- Reload: saved after every step.
- Quit: saved as abandoned.

## 7. End conditions

The game ends after bridge 6.

## 8. AI personalities

| Personality | Category | Rule |
| --- | --- | --- |
| Toll grabber | Textbook | Signs any deal you ask for; charges the greedy toll whenever nothing stops it |
| Fair until the last bridge | Named | Never signs; fair toll on bridges 1 to 5, greedy on bridge 6 |
| Tester | Adaptive | Signs only once you have walked away from a bridge (left one unbuilt). Fair toll on the first bridge you build without a deal, greedy on every one after that |

No randomness in any personality.

## 9. Benchmarks

- Textbook seat: ask for a deal, build only if signed.
- Typical seat: on bridge 1, ask 0.6, don't build 0.25, build 0.15; later, build 0.5, ask 0.35, don't build 0.15; after a greedy toll, the textbook seat.
- Par seats: always build; build until cheated (then textbook); never build; trust but not the last bridge (build on 1 to 5, textbook on 6); ask then build anyway.
- Deterministic seats and personalities: all.
- Checked values (best standard strategy against each opponent): Toll grabber 3 (textbook), worst −12; Fair until the last bridge 4.5 (trust but not the last), textbook −3; Tester 2 (textbook), worst −12.

## 10. Coach me content

| Line | Template |
| --- | --- |
| The textbook says | Plan step: "Work back from the toll: once you've built, greedy pays the AI more, so a promise of fairness isn't enough. A signed deal costs 0.5 and locks in the fair toll, so ask for one and build only if it's signed." Build step without a deal: "Without a signed deal, an owner with nothing more to gain from you charges the greedy toll once the bridge stands, so building now loses 2." |
| People usually | "Most people build on trust at first, and only start asking for signed deals after being charged a greedy toll." |
| So far this opponent has | deals signed and refused, fair and greedy tolls so far |

## 11. Debrief

- **Your result:** totals, rating, benchmarks, the round table (Bridge, Deal, Toll, You, AI; Toll reads "Not built" for a bridge left unbuilt), one row per bridge, top to bottom. Every round table in games 11 to 14 has at most five short columns so it fits the side panel without scrolling sideways.
- **Toll owner:** the opponent's name and rule.
- **Turning point rule:** the first greedy toll; else the first bridge built under a signed deal; else bridge 1.
- **The lesson:** section 1.
- **Example:** "A builder who has already poured the foundations has little room to argue when the client suddenly disputes the price. Builders protect themselves by agreeing stage payments before the work starts."
- **Nash equilibrium:** section 4's theory notes, how many bridges you built under a deal and on trust, and the score of the textbook seat against the same opponent, with the reason when it is low ("it refuses to sign deals but keeps its toll fair until the last bridge").
- **For life:** hold-up and credible commitment, with a line on this game.

## 12. Lesson check

A pool of 50 questions in `src/games/bridge-toll/lesson-checks.js`, rotating as in 01-app-wide.md section 9. Topics: the hold-up problem, why promises are cheap after you commit, paying for a binding deal, walking away as a threat, last-round temptation, everyday cases (builders, landlords, suppliers).

## 13. Acceptance tests

1. Payoffs match section 4 for every path.
2. Toll grabber signs every ask and charges greedy on every unprotected build; the textbook seat scores exactly 3.
3. Fair until the last bridge refuses every ask, is fair on bridges 1 to 5 and greedy on 6.
4. Tester refuses before you have walked away and signs after; fair on the first unprotected build, greedy after.
5. Replaying the same moves gives the same result.
