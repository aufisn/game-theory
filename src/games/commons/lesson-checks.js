// Lesson-check questions for the tragedy of the commons. One is asked after each game,
// rotating so none repeats until all have been asked (01-app-wide 9).
// q: question, o: four options, a: index of the right option, e: explanation (at most 60 words).
export default [
  {
    q: 'Why do shared resources tend to be overused?',
    o: [
      "Because people don't care about the future.",
      'Because each user keeps all of what they take but shares the cost of a smaller stock with others.',
      'Because regrowth is always too slow to matter.',
      'Because messages are not allowed.',
    ],
    a: 1,
    e: 'Taking one more fish gives you the whole fish, while the harm to the stock is split with the other user. When both reason that way, the stock shrinks faster than it can grow back.',
  },
  {
    q: 'What did Elinor Ostrom find about shared resources?',
    o: [
      'They always collapse without outside control.',
      'Only private ownership works.',
      'Communities often manage them well with visible use, matched restraint and simple agreed limits.',
      'They grow faster the more they are used.',
    ],
    a: 2,
    e: 'Studying fisheries, forests and water systems, Ostrom showed that users often avoid the tragedy by watching each other, setting simple rules and answering overuse with sanctions.',
  },
  {
    q: 'One user takes more than their share from a shared fishing ground. Who bears the cost?',
    o: ['Only that user.', 'Everyone who uses the ground, through a smaller stock.', 'Nobody, since fish regrow.', 'Only the other user.'],
    a: 1,
    e: 'The extra catch belongs to the user alone, while the damage to the stock is spread across everyone. That gap between private gain and shared cost drives overuse.',
  },
  {
    q: 'Why can a shared resource collapse even when every user can see it shrinking?',
    o: [
      'Nobody notices the decline.',
      'Regrowth speeds up as the stock falls.',
      'Users must take a fixed amount.',
      'Each user’s restraint mostly helps others, so cutting back alone feels pointless.',
    ],
    a: 3,
    e: 'If you hold back and others don’t, you lose catch and the stock falls anyway. Without a way to match restraint with restraint, each user keeps taking.',
  },
  {
    q: 'Flatmates share a fridge stocked from a common fund, with no rules. What tends to happen?',
    o: [
      'Everyone takes exactly their share.',
      'Popular items run out fast, since each person gets all of what they eat but shares the cost.',
      'The fund grows over time.',
      'Nobody eats anything.',
    ],
    a: 1,
    e: 'It is the same logic as the commons: what you take is yours, and the cost is split. Simple visible rules, like a list or a limit, usually fix it.',
  },
  {
    q: 'In this game, what usually keeps the stock alive longest?',
    o: [
      'Taking as much as possible early.',
      'Matching the other user’s restraint and taking less when the stock is low.',
      'Taking a random amount each season.',
      'Ignoring the messages.',
    ],
    a: 1,
    e: 'A stock that is fished lightly can regrow. Users who answer restraint with restraint, and hold back more when the stock is low, keep the harvest going for longer.',
  },
  {
    q: 'Why do messages between users help in this game, even though they are not binding?',
    o: [
      'They change the payoffs.',
      'They let users signal restraint and check whether others match it.',
      'They force the other user to obey.',
      'They do not help at all.',
    ],
    a: 1,
    e: 'Cheap talk cannot force anything, but it can coordinate expectations. When users say they will hold back and then see the other do so, restraint becomes easier to keep.',
  },
  {
    q: 'A free public parking lot is always full, and people circle for ages. Which idea explains this?',
    o: ['Focal points.', 'The tragedy of the commons.', 'The winner’s curse.', 'The ultimatum game.'],
    a: 1,
    e: 'Each driver gets the whole benefit of a free space while the cost of crowding is shared. Without a price or limit, the lot is overused.',
  },
  {
    q: 'What happened to the cod off Newfoundland, a classic example of the commons?',
    o: [
      'Strict limits kept the stock healthy.',
      'Heavy fishing collapsed the stock, and the fishery was closed in 1992.',
      'The cod moved to another ocean.',
      'Fishing boats were banned for a year, and the stock recovered at once.',
    ],
    a: 1,
    e: 'Years of heavy fishing drove the stock down until Canada closed the fishery entirely. Tens of thousands lost work, and recovery took decades.',
  },
  {
    q: 'Which rule change would most directly reduce overuse in this game?',
    o: [
      'Letting each user take more per season.',
      'A shared, visible limit on what each user takes.',
      'Hiding what each user took.',
      'Shortening the game to one season.',
    ],
    a: 1,
    e: 'A clear limit that everyone can see removes the fear of being the only one holding back. That is one of the simple rules Ostrom found in commons that last.',
  },
];
