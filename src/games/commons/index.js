// Game 8 · Commons module.
import * as rules from './rules.js';
import * as ai from './ai.js';
import * as content from './content.js';

export default {
  id: 'commons',
  rulesVersion: 1,
  roundWord: 'Season',
  ...rules,
  ...content,
  aiView: (state) => rules.view(state, 'ai'),
  personalities: ai.personalities,
  textbookSeat: ai.textbookSeat,
  typicalSeat: ai.typicalSeat,
  parSeats: ai.parSeats,
  deterministicSeats: ['textbook', 'take-10', 'take-10-grab-at-end', 'match-last', 'take-15'],
  deterministicPersonalities: ['greedy', 'sustainable', 'conditional', 'adaptive'],
};
