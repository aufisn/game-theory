// Game 2 · Rubinstein bargaining module.
import * as rules from './rules.js';
import * as ai from './ai.js';
import * as content from './content.js';

export default {
  id: 'rubinstein-bargaining',
  rulesVersion: 1,
  roundWord: 'Offer',
  ...rules,
  ...content,
  aiView: (state) => rules.view(state, 'ai'),
  personalities: ai.personalities,
  textbookSeat: ai.textbookSeat,
  typicalSeat: ai.typicalSeat,
  parSeats: ai.parSeats,
};
