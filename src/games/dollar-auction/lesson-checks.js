// Lesson-check questions for the dollar auction. One is asked after each game,
// rotating so none repeats until all have been asked (01-app-wide 9).
// q: question, o: four options, a: index of the right option, e: explanation (at most 60 words).
export default [
  {
    q: "You've bid 90 for a 100-point prize and the other bidder has bid 95. What's the best way to think about raising to 100?",
    o: [
      "Raise, because you've already spent 90 and must protect it.",
      "Ignore the 90 you've bid; it's lost either way, so ask whether raising is likely to end the contest at a gain.",
      'Always raise until you win.',
      'Raise to 200 to scare the other bidder off.',
    ],
    a: 1,
    e: 'The 90 is a sunk cost: you pay it whether or not you raise. What matters is whether the next raise is likely to end with you winning at a gain, knowing the other bidder faces the same pull to keep going.',
  },
  {
    q: 'Why does bidding in a dollar auction often climb past the prize’s value?',
    o: [
      'Bidders misjudge what the prize is worth.',
      'The rules force bidders to keep going.',
      'Each raise turns a sure loss into a chance of winning, and both bidders see it that way.',
      'The highest bidder pays nothing.',
    ],
    a: 2,
    e: 'The second-highest bidder pays too, so each raise looks better than losing the current bid. Both bidders reason the same way, and the total paid climbs beyond the prize.',
  },
  {
    q: 'What is the simplest defence against the dollar auction trap?',
    o: ['Bid high early to scare others off.', 'Match every raise until the other side stops.', 'Decide before you start how far you will go, and stop there.', 'Never bid in any auction.'],
    a: 2,
    e: 'Once you are in, every step seems rational. A limit set in advance, before past spending starts to pull at you, is the easiest way to avoid escalating.',
  },
  {
    q: 'Twenty minutes into a dull film you paid for, what should decide whether you stay?',
    o: ['The ticket price, so it isn’t wasted.', 'Whether the rest of the film is worth your time.', 'How much other people paid.', 'Whether the cinema is full.'],
    a: 1,
    e: 'The ticket is paid either way. Staying only makes sense if the next hour is better than what else you could do. Money already spent shouldn’t drive the next choice.',
  },
  {
    q: 'What is the Concorde fallacy?',
    o: [
      'Stopping a project because it ran late.',
      'Copying a rival’s project.',
      'Continuing something mainly because so much has already been spent on it.',
      'Starting two projects at once.',
    ],
    a: 2,
    e: 'It is named after the airliner Britain and France kept funding long after it was clear it would never pay back. Past spending is gone whatever you decide; only future costs and gains count.',
  },
  {
    q: 'In the dollar auction, who pays?',
    o: ['Only the winner.', 'The winner and the second-highest bidder.', 'Every bidder, equally.', 'Nobody, until the end.'],
    a: 1,
    e: 'Both the top two bidders pay what they bid, but only the top one gets the prize. That rule is what makes stopping feel so expensive.',
  },
  {
    q: 'When is the best time to drop out of a dollar auction you have entered?',
    o: ['Never, once you have bid.', 'Only after your bids pass the prize’s value.', 'As early as possible, before the losses grow.', 'When the other bidder raises by a small amount.'],
    a: 2,
    e: 'Every round of escalation raises what the loser pays. Leaving early limits your loss; leaving late only means losing more.',
  },
  {
    q: 'Two companies keep raising ad spending to outdo each other, until both earn less than before. Which game does this resemble most?',
    o: ['Focal points.', 'The dollar auction.', 'Stag hunt.', 'Hotelling’s location game.'],
    a: 1,
    e: 'Each raise is meant to win the contest, and stopping means losing what has been spent. Both keep going, and the total spent eats the prize.',
  },
  {
    q: 'Why is a big opening bid sometimes suggested in a dollar auction?',
    o: [
      'It is always the cheapest way to win.',
      'A bid close to the prize leaves little reason for anyone to start a bidding war.',
      'It forces the other bidder to pay double.',
      'It makes the prize worth more.',
    ],
    a: 1,
    e: 'If the first bid already sits just below the prize value, a rival gains little by entering, so a war may never start. It only works if others think it through.',
  },
  {
    q: 'You are losing a long bidding war. What thought is a warning sign of the trap?',
    o: [
      '"The prize is worth less than the total I would pay."',
      '"I can’t stop now, I’ve put in too much."',
      '"I set a limit and I’ve reached it."',
      '"The other bidder seems just as stuck as I am."',
    ],
    a: 1,
    e: 'Feeling that you must protect what you have already spent is the sunk-cost pull. The money is gone either way; only the next step’s cost and benefit matter.',
  },
];
