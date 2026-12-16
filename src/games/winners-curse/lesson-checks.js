// Lesson-check questions for the winner's curse. One is asked after each game,
// rotating so none repeats until all have been asked (01-app-wide 9).
// q: question, o: four options, a: index of the right option, e: explanation (at most 60 words).
export default [
  {
    q: 'Why does every positive offer lose points on average in this game?',
    o: [
      'Because the seller lies about the value.',
      'Because an accepted offer means the value is at most your offer, about half your offer on average, and 1.5 times that is still less than you paid.',
      'Because the company is worth nothing to you.',
      'Because offers are capped at 100.',
    ],
    a: 1,
    e: 'If the owner accepts b, the company is worth between 0 and b to them, b/2 on average, so 0.75 × b to you. You paid b, so on average you lose a quarter of your offer.',
  },
  {
    q: "The owner knows the company's value and you don't. What does their yes to your offer tell you?",
    o: ['That your offer was generous.', 'Nothing at all.', 'That the value to them is at most your offer.', 'That the value is above your offer.'],
    a: 2,
    e: 'The owner only accepts when your offer is at least what the company is worth to them. So every yes comes from the low end of the possible values.',
  },
  {
    q: 'When many bidders compete for something whose value is uncertain, why does the winner often overpay?',
    o: [
      'Auctions are rigged against the winner.',
      'The winner is usually the bidder who overestimated the value most.',
      'Winners always bid last.',
      'Prices always rise after an auction.',
    ],
    a: 1,
    e: 'If each bidder guesses the value with some error, the highest bid tends to come from the biggest overestimate. Careful bidders shade their bids down to allow for this.',
  },
  {
    q: 'A private seller happily accepts your first offer on a used car. What should you consider?',
    o: ['That you got a bargain for sure.', 'That they misheard the offer.', 'Nothing, since a yes is good news.', 'That they may know of a problem you can’t see.'],
    a: 3,
    e: 'A quick yes is information. The seller knows the car better, so their eagerness can mean it’s worth less than you thought. Economists call this the market for lemons.',
  },
  {
    q: 'In this game, which offer gives you the best average result?',
    o: ['100.', '50.', '0.', 'Whatever you offered last time.'],
    a: 2,
    e: 'Every positive offer loses a quarter of itself on average, because only low-value companies accept. Offering nothing is the only way to avoid an expected loss.',
  },
  {
    q: 'What question should you ask whenever the other side knows more than you and decides whether to deal?',
    o: ['How can I offer the most?', 'What would their yes tell me about the value?', 'How quickly can I close?', 'What did others pay?'],
    a: 1,
    e: 'Their decision to accept is itself information. A yes from someone who knows more tends to come when the deal is worse for you than it looks.',
  },
  {
    q: 'Why is "the company is worth 50% more to me than to the owner" not enough to make a positive offer pay?',
    o: [
      'Because the 50% gain is taxed.',
      'Because the owner only sells when the value is low, which outweighs the 50% gain.',
      'Because the owner always rejects.',
      'Because you cannot pay more than 100.',
    ],
    a: 1,
    e: 'A gain on what you buy only helps if you buy at a fair price. Here the owner says yes only to offers above the true value, so the 50% boost on a low value still leaves you short.',
  },
  {
    q: 'A firm wins a bidding contest for a contract against ten rivals. What should it double-check first?',
    o: [
      'Whether it priced the job too low compared with everyone else.',
      'Whether the contract can be signed today.',
      'Whether it can bid even lower next time.',
      'Whether the rivals were surprised.',
    ],
    a: 0,
    e: 'Winning against many bidders can mean you were the most optimistic about the costs. The winner’s curse says to check whether winning itself is a sign you underestimated.',
  },
  {
    q: 'Which situation is least exposed to the winner’s curse?',
    o: [
      'Buying a used car from its owner.',
      'Buying a house in a bidding war.',
      'Buying a new item at a fixed shop price everyone pays.',
      'Bidding for a company whose accounts only the seller has seen.',
    ],
    a: 2,
    e: 'The curse needs the other side to know more and to choose whether to deal with you. A fixed public price, the same for everyone, carries no hidden signal.',
  },
  {
    q: 'An owner who knows the true value accepts any offer at or above it. Which offers will they accept?',
    o: ['Only offers well above the value.', 'Offers at or above the value.', 'Any offer at all.', 'Only offers of exactly the value.'],
    a: 1,
    e: 'Because the owner accepts exactly when your offer covers the value, an accepted offer always means the value was at most what you paid.',
  },
];
