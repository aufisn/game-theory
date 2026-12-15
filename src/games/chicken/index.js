// Game 4 · Chicken module.
import * as rules from './rules.js';
import { REVEALS } from '../reveals.js';
import * as ai from './ai.js';
import * as content from './content.js';

export default {
  id: 'chicken',
  rulesVersion: 1,
  roundWord: 'Round',
  ...rules,
  ...content,
  reveal: (before, after) => REVEALS['chicken'](before, after),
  aiView: (state) => rules.view(state, 'ai'),
  personalities: ai.personalities,
  textbookSeat: ai.textbookSeat,
  typicalSeat: ai.typicalSeat,
  parSeats: ai.parSeats,
  deterministicSeats: ['always-commit', 'firm', 'always-swerve', 'commit-in-even-rounds'],
  deterministicPersonalities: ['bully', 'turn-taker', 'adaptive'],
};
