// Lesson-check questions for focal points. One is asked after each game,
// rotating so none repeats until all have been asked (01-app-wide 9).
// q: question, o: four options, a: index of the right option, e: explanation (at most 60 words).
export default [
  {
    q: "You must meet a friend in a big city, with no way to talk. What's the best way to choose where to go?",
    o: [
      'Go to your own favourite spot.',
      'Pick the place you both would expect each other to pick, such as the most famous landmark.',
      'Pick a random place.',
      'Stay home.',
    ],
    a: 1,
    e: "Coordination works through shared expectations. The famous landmark wins not because it's best, but because each of you expects the other to think of it.",
  },
  {
    q: 'You and a stranger each pick a number from 1 to 100 and win only if you match. What is a good pick?',
    o: ['Your lucky number.', 'A number that stands out to both, such as 1, 50 or 100.', 'A random number.', 'The least obvious number you can think of.'],
    a: 1,
    e: 'Matching depends on shared expectations, not personal taste. Numbers that stand out, like the first, the middle or a round one, are where most people land.',
  },
  {
    q: 'Why do people coordinate far better than chance without talking?',
    o: [
      'They are lucky.',
      'They share the same favourite things.',
      'Some options stand out to everyone, and each expects the other to see that.',
      'Random choices often match.',
    ],
    a: 2,
    e: 'Thomas Schelling showed that people look for what is prominent or unique. Each expects the other to do the same, so they meet on the obvious choice.',
  },
  {
    q: 'You and a stranger each claim part of 100 points without talking. If the claims add to more than 100, both get nothing. What do most people claim?',
    o: ['100.', '75.', '50.', '1.'],
    a: 2,
    e: 'An even split stands out as the obvious answer, so each expects the other to claim 50. Focal points shape bargaining as well as meeting places.',
  },
  {
    q: 'Friends lose each other in a crowded shopping mall. Where do they often find each other?',
    o: ['At their favourite shop.', 'Wherever they happen to be standing.', 'At the main entrance or the information desk.', 'In the car park.'],
    a: 2,
    e: 'The main entrance or information desk stands out to everyone. Each expects the other to think of it, so it works without any plan.',
  },
  {
    q: 'What is the most common mistake in a focal point game?',
    o: [
      'Picking what the other person will expect.',
      'Picking what you personally like best.',
      'Picking the first option.',
      'Picking the most famous option.',
    ],
    a: 1,
    e: 'Your own taste only helps if the other person shares it and knows that. The useful question is what they will expect you to pick.',
  },
  {
    q: 'You must meet a stranger in a city on a given day, but no time was set. What time do most people choose?',
    o: ['9 in the morning.', 'Noon.', 'Whenever they arrive.', 'Midnight.'],
    a: 1,
    e: 'Noon stands out as the obvious middle of the day, so most people pick it. In Schelling’s surveys, most also chose a famous central landmark.',
  },
  {
    q: 'Asked to pick heads or tails and win only if you match a stranger, which do most people choose?',
    o: ['Tails.', 'Heads.', 'Whichever came up last time.', 'They split evenly.'],
    a: 1,
    e: 'Heads is usually said first and feels like the default, so it stands out. Most people pick it, which makes it the best choice when you need to match.',
  },
  {
    q: 'Why do shared culture and background help in focal point games?',
    o: [
      'They make people luckier.',
      'They shape which options stand out, so people with the same background agree more easily.',
      'They make the rules simpler.',
      'They do not help.',
    ],
    a: 1,
    e: 'What feels obvious depends on what people have in common: famous places, round numbers, customs. The more you share, the easier it is to land on the same choice.',
  },
  {
    q: 'Two drivers approach each other on a narrow road. Why do they usually pass without crashing?',
    o: [
      'They always talk first.',
      'They both follow the local rule of which side to keep to, which each expects the other to follow.',
      'One always stops.',
      'By luck.',
    ],
    a: 1,
    e: 'A rule like keeping left or right is a focal point made official. Each driver expects the other to follow it, so both do, and they pass safely.',
  },
];
