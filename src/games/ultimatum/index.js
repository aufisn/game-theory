// Game 3 · Ultimatum module.
import * as rules from './rules.js';
import { REVEALS } from '../reveals.js';
import * as ai from './ai.js';
import * as content from './content.js';

export default {
  id: 'ultimatum',
  rulesVersion: 1,
  roundWord: 'Round',
  ...rules,
  ...content,
  reveal: (before, after) => REVEALS['ultimatum'](before, after),
  aiView: (state) => rules.view(state, 'ai'),
  personalities: ai.personalities,
  textbookSeat: ai.textbookSeat,
  typicalSeat: ai.typicalSeat,
  parSeats: ai.parSeats,
};
