// Game 10 · Hotelling module.
import * as rules from './rules.js';
import { REVEALS } from '../reveals.js';
import * as ai from './ai.js';
import * as content from './content.js';

export default {
  id: 'hotelling',
  rulesVersion: 1,
  roundWord: 'Round',
  ...rules,
  ...content,
  reveal: (before, after) => REVEALS['hotelling'](before, after),
  aiView: (state) => rules.view(state, 'ai'),
  personalities: ai.personalities,
  textbookSeat: ai.textbookSeat,
  typicalSeat: ai.typicalSeat,
  parSeats: ai.parSeats,
  deterministicSeats: ['textbook', 'middle-medium-price', 'middle-then-step-aside', 'copy', 'edge-high-price'],
  deterministicPersonalities: ['textbook', 'copycat', 'adaptive'],
};
