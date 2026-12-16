// Game 9 · Focal points module.
import * as rules from './rules.js';
import { REVEALS } from '../reveals.js';
import { PREVIEWS } from '../previews.js';
import * as ai from './ai.js';
import * as content from './content.js';
import lessonChecks from './lesson-checks.js';

export default {
  id: 'focal-points',
  rulesVersion: 1,
  roundWord: 'Puzzle',
  ...rules,
  ...content,
  lessonChecks,
  preview: (state, value) => PREVIEWS['focal-points'](state, value),
  reveal: (before, after) => REVEALS['focal-points'](before, after),
  aiView: (state) => rules.view(state, 'ai'),
  personalities: ai.personalities,
  textbookSeat: ai.textbookSeat,
  typicalSeat: ai.typicalSeat,
  parSeats: ai.parSeats,
  deterministicSeats: ['textbook', 'always-second', 'follow-their-last', 'most-obvious-then-follow'],
  deterministicPersonalities: ['obvious', 'second', 'adaptive'],
};
