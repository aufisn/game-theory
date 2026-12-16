// Lesson-check questions for the ultimatum game. One is asked after each game,
// rotating so none repeats until all have been asked (01-app-wide 9).
// q: question, o: four options, a: index of the right option, e: explanation (at most 60 words).
export default [
  {
    q: 'In the ultimatum game, why do proposers usually offer far more than 1 point?',
    o: [
      'Because the rules require a fair split.',
      'Because they expect low offers to be rejected, which leaves them with nothing.',
      'Because the responder can make a counter-offer.',
      'Because both players get paid regardless.',
    ],
    a: 1,
    e: 'Responders often reject offers that feel unfair, even at a cost. A proposer who expects that offers more to make sure the deal goes through.',
  },
  {
    q: 'What does the textbook say a responder should do with an offer of 1 point out of 100?',
    o: ['Reject it, because it is unfair.', 'Make a counter-offer.', 'Accept it only in the last round.', 'Accept it, because 1 point beats nothing.'],
    a: 3,
    e: 'If players care only about points, any positive offer beats the 0 that rejection brings. Real responders often turn such offers down, which is why the textbook prediction fails in practice.',
  },
  {
    q: 'In experiments around the world, what do most proposers offer?',
    o: ['About 1 point, as the textbook predicts.', 'Between about 40 and 50 out of 100.', 'More than 70.', 'Nothing at all.'],
    a: 1,
    e: 'Typical offers are 40 to 50 percent, and offers below about 20 percent are rejected around half the time. Proposers act as if they expect fairness to be enforced.',
  },
  {
    q: "In the dictator round the other player can't say no. What do many people still do?",
    o: ['Keep everything, every time.', 'Give everything away.', 'Give some away, though nothing forces them to.', 'Refuse to play.'],
    a: 2,
    e: 'Without the threat of rejection, offers drop but often stay above zero. Part of what people give is real generosity, not only fear of being turned down.',
  },
  {
    q: 'A shop sets a take-it-or-leave-it price that feels greedy. Why might a buyer who wants the item walk away?',
    o: ['To avoid rewarding behaviour they see as unfair, even at a cost.', 'Because walking away always earns a discount.', 'Because they misread the price.', 'Because they must by law.'],
    a: 0,
    e: 'Like responders rejecting low offers, people will give something up to punish what feels unfair. Sellers who know this keep prices where they seem reasonable.',
  },
  {
    q: 'Why is the gap between offers in the ultimatum and dictator rounds useful to know?',
    o: [
      'It shows how much of a fair offer comes from fear of rejection.',
      'It proves people never give without being forced.',
      'It shows proposers make arithmetic mistakes.',
      'It has no meaning.',
    ],
    a: 0,
    e: 'When rejection is possible, offers rise. The difference between the two rounds measures how much of the generosity is strategic rather than freely given.',
  },
  {
    q: 'A responder rejects an offer of 20 out of 100. What did they give up, and why might they do it?',
    o: [
      'Nothing, since rejected offers are paid later.',
      '20 points, to punish an offer that felt unfair.',
      '80 points, to win the round.',
      '20 points, because the rules required it.',
    ],
    a: 1,
    e: 'Rejecting costs the responder the 20 on offer, but it also costs the proposer 80. Many people accept that trade to make a point about fairness.',
  },
  {
    q: 'You are proposing to someone you think cares only about points. What would the textbook offer be?',
    o: ['Half the pie.', 'Most of the pie.', 'The smallest amount above zero.', 'Nothing, since they must accept.'],
    a: 2,
    e: 'A responder who only counts points accepts anything above zero, so the textbook proposer offers the smallest possible positive amount and keeps the rest.',
  },
  {
    q: 'Which proposer usually ends up with the most points against real people?',
    o: ['One who offers 1 point.', 'One who offers close to half.', 'One who offers everything.', 'One who changes the offer at random.'],
    a: 1,
    e: 'Very low offers are often rejected and earn nothing. An offer near half is almost always accepted, so on average it brings the proposer more.',
  },
  {
    q: 'What is the key difference between the ultimatum game and normal haggling?',
    o: [
      'In the ultimatum game there is no money involved.',
      'In the ultimatum game the responder can only accept or reject, with no counter-offer.',
      'In haggling the first offer must be accepted.',
      'There is no difference.',
    ],
    a: 1,
    e: 'A single take-it-or-leave-it offer gives all the bargaining power to the proposer, at least in theory. The responder’s only weapon is to refuse.',
  },
];
