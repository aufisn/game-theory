// Game 9 · The puzzle bank (section 5). Options are in display order; ranking is the AI's, best first.
export const BANK = [
  { id: 1, prompt: 'Heads or tails?', options: ['Heads', 'Tails'], ranking: ['Heads', 'Tails'] },
  { id: 2, prompt: 'Pick a whole number from 1 to 100.', type: 'number', min: 1, max: 100, ranking: [1, 100, 7, 10, 50] },
  {
    id: 3,
    prompt: 'You must meet in New York, place not agreed. Where?',
    options: ['Grand Central Terminal', 'Times Square', 'Empire State Building', 'Central Park', 'Statue of Liberty', 'Brooklyn Bridge'],
    ranking: ['Grand Central Terminal', 'Times Square', 'Empire State Building'],
  },
  { id: 4, prompt: 'Same meeting in New York. What time?', options: ['9:00', '12:00 noon', '15:00', '18:00', '20:00'], ranking: ['12:00 noon', '9:00', '18:00'] },
  {
    id: 5,
    prompt: 'You must meet in Muscat, place not agreed. Where?',
    options: ['Sultan Qaboos Grand Mosque', 'Royal Opera House Muscat', 'Muttrah Corniche', 'Qurum Beach', 'Muscat City Centre mall', 'Al Mouj Marina'],
    ranking: ['Sultan Qaboos Grand Mosque', 'Royal Opera House Muscat', 'Muttrah Corniche'],
  },
  {
    id: 6,
    prompt: 'Split 10 coins. Each of you claims some. If your claims add up to exactly 10, you both score.',
    type: 'coins',
    min: 0,
    max: 10,
    ranking: [5, 4, 6],
  },
  { id: 7, prompt: 'Pick a colour.', options: ['Red', 'Blue', 'Green', 'Yellow', 'Black', 'White'], ranking: ['Red', 'Blue', 'Green'] },
  { id: 8, prompt: 'Pick a letter.', options: ['A', 'B', 'M', 'X', 'Z'], ranking: ['A', 'Z', 'X'] },
  { id: 9, prompt: 'Pick a day of the week.', options: ['Monday', 'Wednesday', 'Friday', 'Saturday', 'Sunday'], ranking: ['Monday', 'Sunday', 'Friday'] },
  { id: 10, prompt: 'Pick a month.', options: ['January', 'April', 'June', 'September', 'December'], ranking: ['January', 'December', 'June'] },
  { id: 11, prompt: 'Pick a card suit.', options: ['Hearts', 'Spades', 'Diamonds', 'Clubs'], ranking: ['Hearts', 'Spades', 'Diamonds'] },
  { id: 12, prompt: 'Pick a shape.', options: ['Circle', 'Square', 'Triangle', 'Star', 'Hexagon'], ranking: ['Circle', 'Square', 'Triangle'] },
  { id: 13, prompt: 'Pick a number from this list.', options: ['7', '13', '99', '100', '261', '555'], ranking: ['100', '7', '13'] },
  { id: 14, prompt: 'You must meet in Paris. Where?', options: ['Eiffel Tower', 'Louvre', 'Notre-Dame', 'Arc de Triomphe', 'Sacré-Cœur'], ranking: ['Eiffel Tower', 'Louvre', 'Arc de Triomphe'] },
  { id: 15, prompt: 'You must meet in London. Where?', options: ['Big Ben', 'Trafalgar Square', 'London Eye', 'Tower Bridge', 'Piccadilly Circus'], ranking: ['Big Ben', 'Trafalgar Square', 'London Eye'] },
  { id: 16, prompt: 'Pick a round number.', options: ['10', '50', '100', '1,000'], ranking: ['100', '10', '1,000'] },
  { id: 17, prompt: 'Pick a word.', options: ['Tree', 'House', 'Sun', 'Car', 'Book'], ranking: ['Sun', 'Tree', 'House'] },
  { id: 18, prompt: 'Pick a fruit.', options: ['Apple', 'Banana', 'Orange', 'Mango', 'Grapes'], ranking: ['Apple', 'Banana', 'Orange'] },
  {
    id: 19,
    prompt: 'Pick a square on the grid.',
    layout: 'grid3',
    options: ['Top-left', 'Top', 'Top-right', 'Left', 'Centre', 'Right', 'Bottom-left', 'Bottom', 'Bottom-right'],
    ranking: ['Top-left', 'Centre', 'Top-right'],
  },
  { id: 20, prompt: 'Pick a time to phone each other.', options: ['9:00', '12:00', '17:00', '20:00'], ranking: ['12:00', '9:00', '20:00'] },
];

export const byPuzzleId = Object.fromEntries(BANK.map((p) => [p.id, p]));
