// Game 10 · Hotelling module.
import * as rules from './rules.js';
import * as ai from './ai.js';
import * as content from './content.js';

export default {
  id: 'hotelling',
  rulesVersion: 1,
  roundWord: 'Round',
  ...rules,
  ...content,
  aiView: (state) => rules.view(state, 'ai'),
  personalities: ai.personalities,
  textbookSeat: ai.textbookSeat,
  typicalSeat: ai.typicalSeat,
};
