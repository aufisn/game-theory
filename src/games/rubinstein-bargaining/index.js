// Game 2 · Rubinstein bargaining module.
import * as rules from './rules.js';
import { REVEALS } from '../reveals.js';
import { PREVIEWS } from '../previews.js';
import * as ai from './ai.js';
import * as content from './content.js';
import lessonChecks from './lesson-checks.js';

export default {
  id: 'rubinstein-bargaining',
  rulesVersion: 1,
  roundWord: 'Offer',
  ...rules,
  ...content,
  lessonChecks,
  preview: (state, value) => PREVIEWS['rubinstein-bargaining'](state, value),
  reveal: (before, after) => REVEALS['rubinstein-bargaining'](before, after),
  aiView: (state) => rules.view(state, 'ai'),
  personalities: ai.personalities,
  textbookSeat: ai.textbookSeat,
  typicalSeat: ai.typicalSeat,
  parSeats: ai.parSeats,
};
