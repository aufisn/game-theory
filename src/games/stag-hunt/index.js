// Game 7 · Stag hunt module.
import * as rules from './rules.js';
import { REVEALS } from '../reveals.js';
import { PREVIEWS } from '../previews.js';
import * as ai from './ai.js';
import * as content from './content.js';
import lessonChecks from './lesson-checks.js';

export default {
  id: 'stag-hunt',
  rulesVersion: 1,
  roundWord: 'Round',
  ...rules,
  ...content,
  lessonChecks,
  preview: (state, value) => PREVIEWS['stag-hunt'](state, value),
  reveal: (before, after) => REVEALS['stag-hunt'](before, after),
  aiView: (state) => rules.view(state, 'ai'),
  personalities: ai.personalities,
  textbookSeat: ai.textbookSeat,
  typicalSeat: ai.typicalSeat,
  parSeats: ai.parSeats,
  deterministicSeats: ['textbook', 'always-stag', 'mirror', 'stag-until-let-down'],
  deterministicPersonalities: ['cautious', 'mirror', 'adaptive'],
};
