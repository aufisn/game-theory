// Game 15 · Penalty kicks module.
import * as rules from './rules.js';
import { REVEALS } from '../reveals.js';
import { PREVIEWS } from '../previews.js';
import * as ai from './ai.js';
import * as content from './content.js';
import lessonChecks from './lesson-checks.js';

export default {
  id: 'penalty-kicks',
  rulesVersion: 1,
  roundWord: 'Kick',
  ...rules,
  ...content,
  lessonChecks,
  preview: (state, value) => PREVIEWS['penalty-kicks'](state, value),
  reveal: (before, after) => REVEALS['penalty-kicks'](before, after),
  aiView: (state) => rules.view(state, 'ai'),
  personalities: ai.personalities,
  textbookSeat: ai.textbookSeat,
  typicalSeat: ai.typicalSeat,
  parSeats: ai.parSeats,
  deterministicSeats: ['always-left', 'alternate', 'left-left-right', 'beat-the-pattern'],
  deterministicPersonalities: ['cycle', 'copycat'],
  // Rated on expected goals, so the luck of each kick doesn't decide the rating.
  ratingScore: ai.ratingScore,
};
