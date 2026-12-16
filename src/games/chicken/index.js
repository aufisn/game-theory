// Game 4 · Chicken module.
import * as rules from './rules.js';
import { REVEALS } from '../reveals.js';
import { PREVIEWS } from '../previews.js';
import * as ai from './ai.js';
import * as content from './content.js';
import lessonChecks from './lesson-checks.js';

export default {
  id: 'chicken',
  rulesVersion: 1,
  roundWord: 'Round',
  ...rules,
  ...content,
  lessonChecks,
  preview: (state, value) => PREVIEWS['chicken'](state, value),
  reveal: (before, after) => REVEALS['chicken'](before, after),
  aiView: (state) => rules.view(state, 'ai'),
  personalities: ai.personalities,
  textbookSeat: ai.textbookSeat,
  typicalSeat: ai.typicalSeat,
  parSeats: ai.parSeats,
  deterministicSeats: ['always-commit', 'firm', 'always-swerve', 'commit-in-even-rounds'],
  deterministicPersonalities: ['bully', 'turn-taker', 'adaptive'],
};
