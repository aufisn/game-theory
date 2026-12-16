// Lesson-check questions for the prisoner's dilemma. One is asked after each game,
// rotating so none repeats until all have been asked (01-app-wide 9).
// q: question, o: four options, a: index of the right option, e: explanation (at most 60 words).
export default [
  {
    q: 'Why can both players keep cooperating in this game, even though defecting pays more in any single round?',
    o: [
      'Because the AI is programmed to be kind.',
      "Because there's a good chance of more rounds, so a defection today can cost you cooperation in later rounds.",
      'Because cooperating always earns more than defecting in a single round.',
      'Because the last round is announced in advance.',
    ],
    a: 1,
    e: "In one round, defecting always pays more. What changes things is the future: with a 75% chance of another round, the cooperation you'd lose by defecting is worth more than the one-round gain.",
  },
  {
    q: 'Two players know the game lasts exactly 10 rounds. What does the textbook predict?',
    o: [
      'Cooperation in every round, since both gain from it.',
      'Cooperation until round 10, then defection.',
      'Defection from round 1, because the known last round unravels backwards.',
      'Taking turns to cooperate and defect.',
    ],
    a: 2,
    e: 'In a known last round there is nothing left to protect, so both defect. Then round 9 has no future worth protecting either, and the reasoning works back to round 1. An uncertain end is what keeps cooperation alive.',
  },
  {
    q: "Which kind of strategy did best in Axelrod's computer tournaments?",
    o: [
      'One that starts nice, hits back, forgives and is easy to read.',
      'One that always defects, so it is never exploited.',
      'One that always cooperates, whatever happens.',
      'One that chooses at random to stay unpredictable.',
    ],
    a: 0,
    e: 'Tit for tat never beat any single opponent, yet it scored best overall. It opened with cooperation, punished defection at once, forgave as soon as the other side came back, and was simple enough for others to learn.',
  },
  {
    q: 'A neighbour who always helps you carry shopping refuses once. What would tit for tat suggest?',
    o: [
      'Never help them again.',
      'Keep helping, whatever they do.',
      'Ask the other neighbours to stop helping them too.',
      'Refuse once in return, then help again as soon as they do.',
    ],
    a: 3,
    e: 'Tit for tat answers a defection once and then forgives. Endless punishment throws away future gains, while never responding invites more defection.',
  },
  {
    q: 'Which of these makes it harder for two players to keep cooperating?',
    o: [
      'A high chance that they will deal with each other again.',
      'Knowing they will never deal with each other again.',
      'Being able to see what the other did last time.',
      'A small gain from defecting.',
    ],
    a: 1,
    e: 'Cooperation rests on the future. When there is no next time, defecting today costs nothing later, so the one-round temptation wins.',
  },
  {
    q: 'In a single round with these payoffs, what is your best move whatever the other player does?',
    o: ['Cooperate.', 'Defect.', 'It depends on what the other player chooses.', 'Either, since both pay the same.'],
    a: 1,
    e: 'If the other cooperates, defecting gets you more. If the other defects, defecting still gets you more. Defection is the best reply to everything, which is why one-off encounters so often go badly.',
  },
  {
    q: 'Both players defect every round. What is true of that outcome?',
    o: [
      "It's the best both could do together.",
      'Neither wants to change alone, yet both would be better off cooperating.',
      'One player is clearly winning.',
      'It only happens when players make mistakes.',
    ],
    a: 1,
    e: 'Mutual defection is the equilibrium: switching alone just gets you exploited. But both cooperating pays each of them more. That gap between what is stable and what is best is the heart of the dilemma.',
  },
  {
    q: 'Why does a strategy that never forgives tend to do badly in long games with occasional mistakes?',
    o: [
      'Because it is too easy to exploit.',
      'Because one accidental defection locks both sides into defecting for good.',
      'Because it cooperates too often.',
      'Because it cannot see the other side’s moves.',
    ],
    a: 1,
    e: 'A single slip, real or misread, triggers punishment forever. Strategies that forgive after a round or two recover the cooperation that a mistake would otherwise destroy.',
  },
  {
    q: 'Two cafés on the same street could both keep prices high, but each is tempted to cut. Which game is this?',
    o: ['Stag hunt.', 'Chicken.', "Prisoner's dilemma.", 'Focal points.'],
    a: 2,
    e: 'Each café gains by undercutting whatever the other does, but if both cut, both earn less than if both held prices. Individual temptation versus a shared better outcome is the prisoner’s dilemma.',
  },
  {
    q: 'What does being easy to read do for a cooperative strategy?',
    o: [
      'It lets others exploit it more easily.',
      'Nothing, as long as it is nice.',
      'It lets others see that cooperating with it pays and defecting does not.',
      'It makes the game end sooner.',
    ],
    a: 2,
    e: 'If others can tell that you reward cooperation and punish defection, their best plan is to cooperate with you. A clever but confusing strategy gives them no reason to.',
  },
];
