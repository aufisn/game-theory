// Game 16 · Centipede module.
import * as rules from './rules.js';
import { REVEALS } from '../reveals.js';
import { PREVIEWS } from '../previews.js';
import * as ai from './ai.js';
import * as content from './content.js';
import lessonChecks from './lesson-checks.js';

export default {
  id: 'centipede',
  rulesVersion: 1,
  roundWord: 'Pot',
  ...rules,
  ...content,
  lessonChecks,
  preview: (state, value) => PREVIEWS.centipede(state, value),
  reveal: (before, after) => REVEALS.centipede(before, after),
  aiView: (state) => rules.view(state, 'ai'),
  personalities: ai.personalities,
  textbookSeat: ai.textbookSeat,
  typicalSeat: ai.typicalSeat,
  parSeats: ai.parSeats,
  deterministicSeats: ['textbook', 'pass-once', 'pass-twice', 'never-take'],
  deterministicPersonalities: ['logician', 'late-taker', 'reader'],
};
