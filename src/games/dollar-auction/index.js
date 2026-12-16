// Game 5 · Dollar auction module.
import * as rules from './rules.js';
import { REVEALS } from '../reveals.js';
import { PREVIEWS } from '../previews.js';
import * as ai from './ai.js';
import * as content from './content.js';
import lessonChecks from './lesson-checks.js';

export default {
  id: 'dollar-auction',
  rulesVersion: 1,
  roundWord: 'Auction',
  timerSeconds: 10,
  ...rules,
  ...content,
  lessonChecks,
  preview: (state, value) => PREVIEWS['dollar-auction'](state, value),
  reveal: (before, after) => REVEALS['dollar-auction'](before, after),
  aiView: (state) => rules.view(state, 'ai'),
  personalities: ai.personalities,
  textbookSeat: ai.textbookSeat,
  typicalSeat: ai.typicalSeat,
  parSeats: ai.parSeats,
  deterministicSeats: ['textbook', 'never-bid', 'bid-once', 'up-to-50', 'up-to-95', 'up-to-150'],
  deterministicPersonalities: ['quitter', 'escalator', 'adaptive'],
};
