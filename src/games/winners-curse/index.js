// Game 6 · Winner's curse module.
import * as rules from './rules.js';
import * as ai from './ai.js';
import * as content from './content.js';

export default {
  id: 'winners-curse',
  rulesVersion: 1,
  roundWord: 'Deal',
  noDifficulty: true,
  ...rules,
  ...content,
  aiView: (state) => rules.view(state),
  personalities: ai.personalities,
  textbookSeat: ai.textbookSeat,
  typicalSeat: ai.typicalSeat,
};
