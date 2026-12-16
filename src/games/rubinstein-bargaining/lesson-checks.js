// Lesson-check questions for bargaining with a shrinking pie. One is asked after each game,
// rotating so none repeats until all have been asked (01-app-wide 9).
// q: question, o: four options, a: index of the right option, e: explanation (at most 60 words).
export default [
  {
    q: 'Two people bargain over 100 points and lose value with every rejection. Who should expect the larger share?',
    o: ['Whoever speaks first, always.', 'The side that loses less from waiting.', 'The side that asks for more at the start.', 'They should always split 50 and 50.'],
    a: 1,
    e: 'Every rejection costs something. The side that loses less by waiting has the stronger threat to say no, so the other side gives up more to settle now.',
  },
  {
    q: 'When every rejection shrinks the pie, when do well-informed players usually agree?',
    o: ['Only at the very last offer.', 'After each side has rejected at least once.', 'At the first offer.', 'Never, because holding out always pays.'],
    a: 2,
    e: 'If both know how much delay costs, the first proposer can offer just enough that the other side gains nothing by waiting. Any rejection only shrinks what there is to share.',
  },
  {
    q: 'Why does the first proposer often get a little more than half?',
    o: [
      'The rules give the first proposer extra points.',
      'The first offer cannot be turned down.',
      'People defer to whoever speaks first.',
      'The other side must wait a round to counter, and waiting costs them.',
    ],
    a: 3,
    e: 'Turning an offer down means waiting for your own turn, and waiting shrinks your share. The proposer can keep part of that cost of waiting as their edge.',
  },
  {
    q: 'A buyer convincingly shows they can walk away and wait months. What does that do to their position?',
    o: ['Strengthens it, because waiting costs them little.', 'Weakens it, because they seem uninterested.', 'Nothing, since the price is set by the item.', 'It forces the seller to refuse.'],
    a: 0,
    e: 'Patience is power. Someone who loses little by waiting can turn offers down cheaply, so the other side has to concede more to settle now.',
  },
  {
    q: 'You lose 25% of the pie per rejection and the other side loses 10%. What should you expect?',
    o: ['An even split, since the pie is the same for both.', 'A larger share, because you have more at stake.', 'A smaller share than the other side, so settling early matters.', 'No deal at all.'],
    a: 2,
    e: 'The side that loses more from delay is the one that has to give way. With the higher cost of waiting, you are better off taking a slightly smaller share early than holding out.',
  },
  {
    q: 'A seller must move house next week. Why do buyers often offer less?',
    o: ['Houses lose value when sellers move.', 'The seller cannot afford a long wait, so their threat to refuse is weak.', 'Buyers dislike sellers in a hurry.', 'The law caps quick sales.'],
    a: 1,
    e: 'A seller under time pressure pays heavily for each week of delay. Buyers who sense that can push the price down, because refusing their offer costs the seller more than it costs them.',
  },
  {
    q: 'Both sides keep rejecting until the last offer, and it is rejected too. What has happened?',
    o: ['The tougher bargainer won.', 'Both got nothing, though any earlier deal would have been better for both.', 'The pie was saved for later.', 'The side that rejected last came out ahead.'],
    a: 1,
    e: 'Holding out only pays if the other side gives way. When neither does, the pie shrinks to nothing. Any agreement along the way would have left both better off.',
  },
  {
    q: 'What is the main cost of a negotiation that drags on, in this game?',
    o: ['Lawyers’ fees.', 'Every round of delay shrinks the value of whatever you finally agree.', 'The other side learns your secrets.', 'There is no cost, only a later deal.'],
    a: 1,
    e: 'Here the cost is built in: each rejection makes every point worth less. Real negotiations work the same way when delay means lost sales, wages or time.',
  },
  {
    q: 'You can see the other side loses much more from delay than you do. What is a sensible first offer?',
    o: ['Ask for a large share, since they need to settle more than you.', 'Offer them most of the pie to be safe.', 'Wait for them to make the first offer.', 'Always offer exactly half.'],
    a: 0,
    e: 'Their high cost of waiting makes rejecting you expensive for them. You can ask for more, as long as accepting still beats what they would get by waiting another round.',
  },
  {
    q: 'Why does a small, quick deal often beat a bigger deal later in this game?',
    o: ['Small deals are always fairer.', 'Later deals are not allowed.', 'The bigger share later can be worth less than the smaller share now.', 'The AI always accepts small deals.'],
    a: 2,
    e: 'A share is only worth what the pie is worth when you agree. After a few rejections, a larger slice of a much smaller pie can leave you with less.',
  },
];
