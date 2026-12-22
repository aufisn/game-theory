// Game 12 · Oasis auction module.
import * as rules from './rules.js';
import { REVEALS } from '../reveals.js';
import { PREVIEWS } from '../previews.js';
import * as ai from './ai.js';
import * as content from './content.js';
import lessonChecks from './lesson-checks.js';

export default {
  id: 'oasis-auction',
  rulesVersion: 1,
  roundWord: 'Oasis',
  ...rules,
  ...content,
  lessonChecks,
  preview: (state, value) => PREVIEWS['oasis-auction'](state, value),
  reveal: (before, after) => REVEALS['oasis-auction'](before, after),
  aiView: (state) => rules.view(state, 'ai'),
  personalities: ai.personalities,
  textbookSeat: ai.textbookSeat,
  typicalSeat: ai.typicalSeat,
  parSeats: ai.parSeats,
};
