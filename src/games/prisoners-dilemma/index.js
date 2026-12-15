// Game 1 · Repeated prisoner's dilemma. Assembles the game module (01-app-wide.md, 20.3).
import * as rules from './rules.js';
import * as ai from './ai.js';
import * as content from './content.js';

export default {
  id: 'prisoners-dilemma',
  rulesVersion: 1,
  roundWord: 'Round',
  totalRounds: () => null,
  ...rules,
  ...content,
  aiView: (state) => rules.view(state, 'ai'),
  personalities: ai.personalities,
  textbookSeat: ai.textbookSeat,
  typicalSeat: ai.typicalSeat,
};
