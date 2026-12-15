// Game 1 · AI personalities. Each decide(view, rng) sees only the view.
import { chance } from '../../lib/rng.js';

const last = (a) => a[a.length - 1];

/** Typical player (section 8.1), written for either seat: (opp, me) of last round. */
export function typical(view, rng) {
  if (view.round === 1) return chance(rng, 0.5) ? 'C' : 'D';
  const opp = last(view.opp);
  const me = last(view.my);
  const p = { CC: 0.85, DC: 0.3, CD: 0.6, DD: 0.2 }[opp + me];
  return chance(rng, p) ? 'C' : 'D';
}

export function titForTat(view) {
  return view.round === 1 ? 'C' : last(view.opp);
}

export function generousTft(view, rng) {
  if (view.round === 1) return 'C';
  if (last(view.opp) === 'D') return chance(rng, 0.1) ? 'C' : 'D';
  return 'C';
}

export function grim(view) {
  return view.opp.includes('D') ? 'D' : 'C';
}

export const WINDOW = 6;
export const PROBE_ROUND = 4;

/**
 * Classify the player for the adaptive personality (section 8.2), from the
 * last WINDOW rounds only, so a change of style is noticed.
 */
export function classify(view) {
  const start = Math.max(0, view.opp.length - WINDOW);
  const opp = view.opp.slice(start);
  const my = view.my.slice(start);
  const n = opp.length;
  const defects = opp.filter((m) => m === 'D').length;
  if (defects / n >= 0.6) return 'defector';
  // How the player answered the AI's defections inside the window.
  let forgave = 0;
  let hitBack = 0;
  for (let i = 1; i < n; i++) {
    if (my[i - 1] !== 'D') continue;
    if (opp[i] === 'C') forgave++;
    else hitBack++;
  }
  if (forgave >= 1 && hitBack === 0) return 'pushover';
  let matched = 0;
  for (let i = 1; i < n; i++) if (opp[i] === my[i - 1]) matched++;
  if (n >= 2 && matched / (n - 1) >= 0.75) return 'reciprocator';
  return 'other';
}

/** True in the probe round if the player has never defected and neither has the AI. */
export function probes(view) {
  return view.round === PROBE_ROUND && !view.opp.includes('D') && !view.my.includes('D');
}

export function adaptive(view, rng) {
  if (view.round < PROBE_ROUND) return titForTat(view);
  if (probes(view)) return 'D';
  const c = classify(view);
  if (c === 'defector') return 'D';
  if (c === 'pushover') return chance(rng, 0.5) ? 'D' : 'C';
  if (c === 'reciprocator') return generousTft(view, rng);
  return titForTat(view);
}

export const personalities = {
  'always-defect': {
    category: 'textbook',
    name: 'Always defect',
    rule: 'Defects every round.',
    decide: () => 'D',
  },
  typical: {
    category: 'human',
    name: 'Typical player',
    rule: 'Plays like people in experiments: cooperates half the time at first, then mostly answers your last move in kind.',
    decide: typical,
  },
  'tit-for-tat': {
    category: 'named',
    name: 'Tit-for-tat',
    rule: 'Cooperates first, then copies your last move.',
    decide: titForTat,
  },
  'generous-tit-for-tat': {
    category: 'named',
    name: 'Generous tit-for-tat',
    rule: 'Like tit-for-tat, but forgives a defection 1 time in 10.',
    decide: generousTft,
  },
  'grim-trigger': {
    category: 'named',
    name: 'Grim trigger',
    rule: 'Cooperates until you defect once, then defects for the rest of the game.',
    decide: grim,
  },
  adaptive: {
    category: 'adaptive',
    name: 'Adaptive',
    rule: 'Plays tit-for-tat for three rounds, then defects once in round 4 to test you if you have only cooperated. From then on it reads your last six rounds: it punishes defectors, exploits you half the time if you let its defections go, and cooperates with players who hit back once and then forgive.',
    decide: adaptive,
  },
};

export const textbookSeat = () => 'D';

/** Standard strategies for the rating (01-app-wide.md, 8.4). */
export const parSeats = {
  'always-cooperate': () => 'C',
  'tit-for-tat': titForTat,
  'grim-trigger': grim,
  'tit-for-two-tats': (v) => (v.opp.length >= 2 && v.opp.slice(-2).every((m) => m === 'D') ? 'D' : 'C'),
};
export const typicalSeat = typical;
