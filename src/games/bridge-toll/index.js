// Game 11 · Bridge toll module.
import * as rules from './rules.js';
import { REVEALS } from '../reveals.js';
import { PREVIEWS } from '../previews.js';
import * as ai from './ai.js';
import * as content from './content.js';
import lessonChecks from './lesson-checks.js';

export default {
  id: 'bridge-toll',
  rulesVersion: 1,
  roundWord: 'Bridge',
  ...rules,
  ...content,
  lessonChecks,
  preview: (state, value) => PREVIEWS['bridge-toll'](state, value),
  reveal: (before, after) => REVEALS['bridge-toll'](before, after),
  aiView: (state) => rules.view(state),
  personalities: ai.personalities,
  textbookSeat: ai.textbookSeat,
  typicalSeat: ai.typicalSeat,
  parSeats: ai.parSeats,
  deterministicSeats: ['textbook', 'always-build', 'build-until-cheated', 'never-build', 'trust-but-not-the-last', 'deal-then-build-anyway'],
  deterministicPersonalities: ['grabber', 'last-bridge', 'tester'],
};
