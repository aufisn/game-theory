// Game 3 · Ultimatum module.
import * as rules from './rules.js';
import { REVEALS } from '../reveals.js';
import { PREVIEWS } from '../previews.js';
import * as ai from './ai.js';
import * as content from './content.js';
import lessonChecks from './lesson-checks.js';

export default {
  id: 'ultimatum',
  rulesVersion: 1,
  roundWord: 'Round',
  ...rules,
  ...content,
  lessonChecks,
  preview: (state, value) => PREVIEWS['ultimatum'](state, value),
  reveal: (before, after) => REVEALS['ultimatum'](before, after),
  aiView: (state) => rules.view(state, 'ai'),
  personalities: ai.personalities,
  textbookSeat: ai.textbookSeat,
  typicalSeat: ai.typicalSeat,
  parSeats: ai.parSeats,
};
