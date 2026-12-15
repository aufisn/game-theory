// Game 7 · Stag hunt module.
import * as rules from './rules.js';
import * as ai from './ai.js';
import * as content from './content.js';

export default {
  id: 'stag-hunt',
  rulesVersion: 1,
  roundWord: 'Round',
  ...rules,
  ...content,
  aiView: (state) => rules.view(state, 'ai'),
  personalities: ai.personalities,
  textbookSeat: ai.textbookSeat,
  typicalSeat: ai.typicalSeat,
  parSeats: ai.parSeats,
  deterministicSeats: ['textbook', 'always-stag', 'mirror', 'stag-until-let-down'],
  deterministicPersonalities: ['cautious', 'mirror', 'adaptive'],
};
