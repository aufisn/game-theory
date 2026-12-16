// Lesson-check questions for Hotelling's location game. One is asked after each game,
// rotating so none repeats until all have been asked (01-app-wide 9).
// q: question, o: four options, a: index of the right option, e: explanation (at most 60 words).
export default [
  {
    q: 'Why do the sellers do better apart than side by side once they can set prices?',
    o: [
      'Customers prefer walking.',
      'Side by side, any price cut steals every customer, which drives prices down; apart, each has nearby customers and can charge more.',
      'Prices are fixed in phase 2.',
      'The middle spot is not allowed in phase 2.',
    ],
    a: 1,
    e: "At the same spot, customers just pick the cheaper seller, so prices fall to the floor. Apart, each seller is closer to some customers than the other is, so a slightly higher price doesn't lose them.",
  },
  {
    q: 'With prices fixed, where do two ice-cream sellers on a beach end up?',
    o: ['At the two ends.', 'A quarter of the way from each end.', 'Side by side in the middle.', 'Wherever the sun is strongest.'],
    a: 2,
    e: 'Each step toward the centre wins customers from the other seller. They keep moving inward until both sit in the middle, even though customers at the ends walk further.',
  },
  {
    q: 'Why do election candidates often move toward the centre?',
    o: [
      'Extreme views are not allowed.',
      'Voters at the edges never vote.',
      'To win voters in the middle while keeping those on their own side.',
      'The centre is always right.',
    ],
    a: 2,
    e: 'This is the fixed-price logic: voters pick the closest candidate, so moving toward the middle wins votes without losing those further out on your side.',
  },
  {
    q: 'Two cafés compete on price. Why might they choose different neighbourhoods?',
    o: ['Rent is always lower further apart.', 'Apart, each has nearby regulars and avoids a price war.', 'They are not allowed to be close.', 'Customers like long walks.'],
    a: 1,
    e: 'Next to each other, the cheaper café wins every customer, so prices fall. Apart, each is closer to some customers than the other is, so both can charge more.',
  },
  {
    q: 'Side by side with prices free to change, what happens to prices?',
    o: ['They rise.', 'They stay where they started.', 'They fall as each undercuts the other.', 'They settle halfway.'],
    a: 2,
    e: 'When customers see no difference except price, a small cut takes all of them. Both keep undercutting until there is nothing left to cut.',
  },
  {
    q: 'With prices fixed, why is the middle the best spot?',
    o: [
      'It has the most customers in front of it.',
      'Whatever the other seller does, being closer to the centre than them wins you more of the line.',
      'It is the cheapest spot.',
      'Customers only shop in the middle.',
    ],
    a: 1,
    e: 'Customers go to the nearest seller. Moving toward the middle takes customers from the other seller without losing any behind you, so both drift to the centre.',
  },
  {
    q: 'Customers would walk least if the two sellers stood at the quarter points. Why don’t they stay there when prices are fixed?',
    o: [
      'Customers dislike the quarter points.',
      'Each seller can grab more customers by moving toward the centre.',
      'The rules forbid it.',
      'It costs more to stand there.',
    ],
    a: 1,
    e: 'The quarter points are best for customers, but not stable: either seller gains by stepping inward. The sellers’ interest and the customers’ interest pull apart.',
  },
  {
    q: 'Why do so many radio stations play much the same popular music?',
    o: [
      'Listeners only like one kind of music.',
      'Each station aims for the largest middle audience, so they crowd the same spot.',
      'Rules require it.',
      'Other music costs more.',
    ],
    a: 1,
    e: 'Like sellers on a beach with fixed prices, stations chase the middle of the audience. They end up close together, leaving listeners at the edges less served.',
  },
  {
    q: 'What changes the sellers’ best locations between phase 1 and phase 2?',
    o: [
      'The number of customers.',
      'Whether they can compete on price.',
      'The length of the street.',
      'Nothing changes.',
    ],
    a: 1,
    e: 'With fixed prices, location is the only weapon, so they crowd the middle. Once prices are free, being apart protects each from a price war, so they spread out.',
  },
  {
    q: 'Two petrol stations stand opposite each other at a junction. What would Hotelling predict about their prices?',
    o: [
      'Very different prices.',
      'Close prices, since any gap sends drivers across the road.',
      'Prices set by the weather.',
      'Prices higher than stations far apart.',
    ],
    a: 1,
    e: 'Side by side, drivers simply pick the cheaper station. Neither can charge much more than the other without losing almost everyone.',
  },
];
