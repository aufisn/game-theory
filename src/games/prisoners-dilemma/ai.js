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

/** Classify the player for the adaptive personality (section 8.2). */
export function classify(view) {
  const n = view.opp.length;
  const defects = view.opp.filter((m) => m === 'D').length;
  if (defects / n >= 0.6) return 'defector';
  const coops = n - defects;
  let coopAfterAiDefect = 0;
  for (let i = 1; i < n; i++) if (view.my[i - 1] === 'D' && view.opp[i] === 'C') coopAfterAiDefect++;
  if (coops / n >= 0.8 && coopAfterAiDefect >= 2) return 'pushover';
  let matched = 0;
  for (let i = 1; i < n; i++) if (view.opp[i] === view.my[i - 1]) matched++;
  if (n >= 2 && matched / (n - 1) >= 0.75) return 'reciprocator';
  return 'other';
}

export function adaptive(view, rng) {
  if (view.round <= 3) return titForTat(view);
  const c = classify(view);
  if (c === 'defector') return 'D';
  if (c === 'pushover') return chance(rng, 0.3) ? 'D' : 'C';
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
    rule: 'Plays tit-for-tat for three rounds, then sizes you up every round: punishes defectors, exploits pushovers and forgives reciprocators.',
    decide: adaptive,
  },
};

export const textbookSeat = () => 'D';
export const typicalSeat = typical;
