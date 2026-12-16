// Game 1 · Repeated prisoner's dilemma. Assembles the game module (01-app-wide.md, 20.3).
import * as rules from './rules.js';
import { REVEALS } from '../reveals.js';
import { PREVIEWS } from '../previews.js';
import * as ai from './ai.js';
import * as content from './content.js';
import lessonChecks from './lesson-checks.js';

export default {
  id: 'prisoners-dilemma',
  rulesVersion: 1,
  roundWord: 'Round',
  totalRounds: () => null,
  roundNote: (state, n) => (n < rules.MIN_ROUNDS ? `at least ${rules.MIN_ROUNDS} rounds` : 'could end any round now'),
  ...rules,
  ...content,
  lessonChecks,
  preview: (state, value) => PREVIEWS['prisoners-dilemma'](state, value),
  reveal: (before, after) => REVEALS['prisoners-dilemma'](before, after),
  aiView: (state) => rules.view(state, 'ai'),
  personalities: ai.personalities,
  textbookSeat: ai.textbookSeat,
  typicalSeat: ai.typicalSeat,
  parSeats: ai.parSeats,
  deterministicSeats: ['textbook', 'always-cooperate', 'tit-for-tat', 'grim-trigger', 'tit-for-two-tats'],
  deterministicPersonalities: ['always-defect', 'tit-for-tat', 'grim-trigger'],
};
