// Game 14 · Design the contract module.
import * as rules from './rules.js';
import { REVEALS } from '../reveals.js';
import { PREVIEWS } from '../previews.js';
import * as ai from './ai.js';
import * as content from './content.js';
import lessonChecks from './lesson-checks.js';

export default {
  id: 'design-the-contract',
  rulesVersion: 1,
  roundWord: 'Hire',
  ...rules,
  ...content,
  lessonChecks,
  preview: (state, value) => PREVIEWS['design-the-contract'](state, value),
  reveal: (before, after) => REVEALS['design-the-contract'](before, after),
  aiView: (state) => rules.view(state, 'ai'),
  personalities: ai.personalities,
  textbookSeat: ai.textbookSeat,
  typicalSeat: ai.typicalSeat,
  parSeats: ai.parSeats,
  deterministicSeats: ['textbook', 'always-flat', 'mostly-flat', 'big-bonus', 'bonus-only'],
  deterministicPersonalities: ['honest', 'overconfident', 'word-of-mouth'],
  // Rated on expected points, so the luck of each climb doesn't decide the rating.
  ratingScore: ai.ratingScore,
};
