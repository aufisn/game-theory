// Game 6 · Winner's curse module.
import * as rules from './rules.js';
import { REVEALS } from '../reveals.js';
import { PREVIEWS } from '../previews.js';
import * as ai from './ai.js';
import * as content from './content.js';
import lessonChecks from './lesson-checks.js';
import { round1, sum } from '../../lib/util.js';

export default {
  id: 'winners-curse',
  rulesVersion: 1,
  roundWord: 'Deal',
  noDifficulty: true,
  ...rules,
  ...content,
  lessonChecks,
  preview: (state, value) => PREVIEWS['winners-curse'](state, value),
  reveal: (before, after) => REVEALS['winners-curse'](before, after),
  aiView: (state) => rules.view(state),
  personalities: ai.personalities,
  textbookSeat: ai.textbookSeat,
  typicalSeat: ai.typicalSeat,
  parSeats: ai.parSeats,
  deterministicSeats: ['textbook', 'offer-25', 'offer-50'],
  deterministicPersonalities: ['seller'],
  // Rated on expected points, so the luck of the hidden values doesn't decide the rating.
  ratingScore: (state) => round1(sum(state.rounds.map((r) => (r.offer === null ? 0 : rules.expected(r.offer))))),
};
