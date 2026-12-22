// Game 13 · Trade, don't split module.
import * as rules from './rules.js';
import { REVEALS } from '../reveals.js';
import { PREVIEWS } from '../previews.js';
import * as ai from './ai.js';
import * as content from './content.js';
import lessonChecks from './lesson-checks.js';

export default {
  id: 'trade-dont-split',
  rulesVersion: 1,
  roundWord: 'Proposal',
  ...rules,
  ...content,
  lessonChecks,
  preview: (state, value) => PREVIEWS['trade-dont-split'](state, value),
  reveal: (before, after) => REVEALS['trade-dont-split'](before, after),
  aiView: (state) => rules.view(state, 'ai'),
  personalities: ai.personalities,
  textbookSeat: ai.textbookSeat,
  typicalSeat: ai.typicalSeat,
  parSeats: ai.parSeats,
  deterministicSeats: ['textbook', 'split-everything', 'fair-trade', 'ask-for-everything', 'hold-out'],
  deterministicPersonalities: ['splitter', 'hard-bargainer', 'reader'],
};
