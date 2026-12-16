// Lesson-check questions for the stag hunt. One is asked after each game,
// rotating so none repeats until all have been asked (01-app-wide 9).
// q: question, o: four options, a: index of the right option, e: explanation (at most 60 words).
export default [
  {
    q: 'In the stag hunt, why might a sensible player pick hare even though stag and stag is best for both?',
    o: [
      'Because hare is worth more than stag.',
      'Because stag pays only if the other player also picks stag, and hare is safe either way.',
      'Because the other player always picks hare.',
      'Because picking hare punishes the other player.',
    ],
    a: 1,
    e: "Hare guarantees 3. Stag gives 4 only if the other side also goes for it, and 0 if not. Unless you're fairly sure of your partner, the safe choice is tempting, even though both would do better together.",
  },
  {
    q: 'How is the stag hunt different from the prisoner’s dilemma?',
    o: [
      'In the stag hunt, letting the other down pays more.',
      'In the stag hunt, nobody gains by letting the other down; the risk is being let down.',
      'The stag hunt has only one stable outcome.',
      'There is no difference.',
    ],
    a: 1,
    e: 'In the prisoner’s dilemma defecting always pays more. In the stag hunt, if you trust your partner to go for stag, stag is your best reply. The problem is trust, not temptation.',
  },
  {
    q: 'Which outcomes are stable in the stag hunt?',
    o: ['Only both hunting hare.', 'Both hunting stag, and both hunting hare.', 'One hunting stag and one hunting hare.', 'None.'],
    a: 1,
    e: 'If your partner goes for stag, so should you; if they go for hare, hare is better for you. Both matching outcomes are stable, and only one of them is good.',
  },
  {
    q: 'What helps a group move from the safe outcome to the better one?',
    o: ['Punishing anyone who plays safe.', 'Keeping everyone’s choices secret.', 'Signals of commitment and a record of showing up.', 'Lowering the reward for working together.'],
    a: 2,
    e: 'People choose the risky, better option when they are confident others will too. Public commitments and past reliability build that confidence.',
  },
  {
    q: 'Neighbours agree to clean a park together on Saturday. Why might many stay home?',
    o: [
      'Cleaning alone pays more.',
      'They doubt enough others will come, and going alone wastes the morning.',
      'The park is already clean.',
      'Staying home punishes the others.',
    ],
    a: 1,
    e: 'The job is worth doing only if enough people show up. Unsure of the others, staying home is the safe choice, even though everyone would prefer a clean park.',
  },
  {
    q: 'Your partner has picked stag every round so far. What is your best reply this round?',
    o: ['Hare, to be safe.', 'Stag.', 'Hare, to test them.', 'It makes no difference.'],
    a: 1,
    e: 'If you expect stag from your partner, stag pays you 4 against hare’s 3. A track record of showing up is exactly what makes the better outcome reachable.',
  },
  {
    q: 'Why is hare called the risk-dominant choice here?',
    o: [
      'It pays most when both pick it.',
      'It does better when you are unsure what the other side will do.',
      'It is the only stable outcome.',
      'It punishes the other player.',
    ],
    a: 1,
    e: 'If you think the other side is about as likely to pick either, hare’s sure 3 beats stag’s gamble. Stag pays more together; hare is the safer bet under doubt.',
  },
  {
    q: 'Friends plan a group trip that happens only if everyone books. Each could instead make a cheaper solo plan. Which game is this?',
    o: ['Chicken.', 'Stag hunt.', 'Dollar auction.', 'Ultimatum game.'],
    a: 1,
    e: 'The group trip is the better shared outcome, but it needs everyone. Booking it alone wastes money, so doubt pushes people toward the safe solo plan.',
  },
  {
    q: 'After one round where your partner picked hare, what tends to happen next in real groups?',
    o: [
      'Trust usually grows.',
      'Doubt grows, and more people switch to the safe choice.',
      'Nothing changes.',
      'Everyone switches to stag.',
    ],
    a: 1,
    e: 'One let-down makes the risky option look riskier. Groups can slide toward the safe, worse outcome quickly, and climbing back takes repeated signs of commitment.',
  },
  {
    q: 'What is lost when both players settle on hare?',
    o: ['Nothing, since hare is just as good.', 'The extra payoff that both could have had from hunting stag together.', 'All their points.', 'The chance to punish each other.'],
    a: 1,
    e: 'Both hunting hare is stable and safe, but each earns less than they would together on stag. The loss is the gain from cooperation that doubt kept them from taking.',
  },
];
