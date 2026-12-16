// Lesson-check questions for chicken. One is asked after each game,
// rotating so none repeats until all have been asked (01-app-wide 9).
// q: question, o: four options, a: index of the right option, e: explanation (at most 60 words).
export default [
  {
    q: 'In chicken, when does committing to go straight pay off?',
    o: [
      'Always, because the other side must swerve.',
      'When the other side sees the commitment and has not committed too.',
      'Only in the last round.',
      'Never, because a crash is always possible.',
    ],
    a: 1,
    e: "A commitment works because it changes the other side's best reply: swerving costs them 1, a crash costs them 10. If they have committed too, nobody can back down and both crash.",
  },
  {
    q: 'Two drivers head straight at each other. Which outcomes are stable in the textbook sense?',
    o: ['Both swerve.', 'Both go straight.', 'One goes straight and the other swerves.', 'None of them.'],
    a: 2,
    e: 'If the other goes straight, swerving beats a crash. If the other swerves, going straight wins. So the stable outcomes have one of each, and the fight is over who gets to go straight.',
  },
  {
    q: 'Why does visibly throwing your steering wheel out of the window help in chicken?',
    o: [
      'It makes your car faster.',
      'It makes a crash less painful.',
      "It shows you can't swerve, so their best reply is to swerve.",
      'It breaks the rules, so you win by default.',
    ],
    a: 2,
    e: 'By removing your own way to back down, you change the other side’s choice: a sure crash unless they swerve. It only works if they see it and believe it.',
  },
  {
    q: 'Both sides have publicly locked themselves in and cannot back down. What happens?',
    o: ['One side backs down anyway.', 'They crash.', 'The commitments cancel out and both swerve.', 'They both win.'],
    a: 1,
    e: 'Commitment works against a side that can still give way. When both are locked in, the crash nobody wanted becomes certain.',
  },
  {
    q: 'In a standoff, why is it often wise to leave the other side a way to back down without looking weak?',
    o: [
      'Because backing down is never costly.',
      'Because it guarantees you win.',
      'Because a side with no face-saving exit may choose the crash.',
      'Because they will win otherwise.',
    ],
    a: 2,
    e: 'If backing down looks humiliating, the other side may count it as worse than a crash. Giving them a dignified way out keeps swerving their best reply.',
  },
  {
    q: 'Without any commitment, why does the textbook player go straight only rarely?',
    o: [
      'Because going straight is against the rules.',
      'Because the crash is so costly that a small risk of it outweighs the gain.',
      'Because swerving always pays more.',
      'Because the AI always goes straight.',
    ],
    a: 1,
    e: 'Going straight gains a little if the other swerves, but risks a heavy crash. The textbook mixes in just enough straight driving that the other side is indifferent, and here that is not often.',
  },
  {
    q: 'Two neighbours argue over who should trim a shared hedge. Each hopes the other gives in, but if neither does the hedge blocks both drives. Which game is this?',
    o: ["Prisoner's dilemma.", 'Chicken.', 'Stag hunt.', 'Focal points.'],
    a: 1,
    e: 'Each wants the other to give way, and giving way is better than the shared disaster of nobody acting. That is the structure of chicken.',
  },
  {
    q: 'What makes a commitment believable in chicken?',
    o: [
      'Saying it loudly and often.',
      'Making backing down impossible or very costly for yourself, where the other side can see it.',
      'Threatening many different things at once.',
      'Changing your mind each round.',
    ],
    a: 1,
    e: 'Words alone are cheap. A commitment convinces when you have actually removed or punished your own option to retreat, and the other side can see that you have.',
  },
  {
    q: 'You commit to going straight, but the other side never noticed. What is the risk?',
    o: ['None, because commitment always works.', 'They may go straight too, and you crash.', 'They are forced to swerve.', 'The round is replayed.'],
    a: 1,
    e: 'A commitment changes the other side’s choice only if they know about it. An unseen commitment just removes your own way out.',
  },
  {
    q: 'Why do both sides in a real crisis often look for a compromise that lets each claim a win?',
    o: [
      'Because compromise always pays more than winning.',
      'Because the shared cost of a crash is far bigger than the gain from making the other back down.',
      'Because the rules require it.',
      'Because they cannot see each other’s moves.',
    ],
    a: 1,
    e: 'In chicken the worst outcome hurts both badly. A deal that lets each side save face avoids that outcome, which matters more than winning the standoff outright.',
  },
];
