// The game engine: starts games, applies moves, runs the AI and computes
// benchmarks. Pure logic with no DOM, so Node tests can drive it.

import { makeRng, streamSeed, simSeed, pick } from '../lib/rng.js';
import { clone, round1 } from '../lib/util.js';

export const APP_VERSION = '1.0.0';
export const SIMULATIONS = 1000;

const POOLS = {
  easy: ['textbook', 'human'],
  normal: ['textbook', 'human', 'named'],
  hard: ['textbook', 'human', 'named', 'adaptive'],
};

/** Personality ids that can be drawn at this difficulty (01-app-wide.md, 3.2). */
export function personalityPool(game, difficulty) {
  const cats = POOLS[difficulty] || POOLS.easy;
  return Object.entries(game.personalities)
    .filter(([, p]) => cats.includes(p.category))
    .map(([id]) => id);
}

/** Draw a personality, excluding the last one used at this title and difficulty. */
export function drawPersonality(game, difficulty, seed, lastId) {
  let pool = personalityPool(game, game.noDifficulty ? 'hard' : difficulty);
  if (pool.length > 1 && lastId) pool = pool.filter((id) => id !== lastId);
  const rng = makeRng(streamSeed(seed, 'personality'));
  return pick(rng, pool);
}

function uuid() {
  if (globalThis.crypto && globalThis.crypto.randomUUID) return globalThis.crypto.randomUUID();
  return 'id-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e9).toString(36);
}

/**
 * Start a game. Returns the in-progress record that is saved to storage.
 * ctx: { lastPersonality, recentHidden, personality (tests only), now }
 */
export function startGame(game, { seed, options = {}, difficulty = 'easy', mode = 'coach', ctx = {} }) {
  const setupRng = makeRng(streamSeed(seed, 'setup'));
  const opts = { ...defaultOptions(game), ...options };
  const hidden = game.setup(setupRng, opts, ctx);
  const personality = ctx.personality || drawPersonality(game, difficulty, seed, ctx.lastPersonality);
  const rec = {
    id: ctx.id || uuid(),
    gameId: game.id,
    rulesVersion: game.rulesVersion,
    appVersion: APP_VERSION,
    startedAt: (ctx.now || new Date()).toISOString(),
    mode,
    difficulty: game.noDifficulty ? 'none' : difficulty,
    options: opts,
    seed: seed >>> 0,
    personality,
    hidden,
    state: game.initialState(hidden, opts),
    rng: { ai: streamSeed(seed, 'ai'), noise: streamSeed(seed, 'noise') },
    revealed: false,
    revealedRound: null,
    resumed: false,
  };
  return runAi(game, rec);
}

export function defaultOptions(game) {
  const o = {};
  for (const opt of game.options || []) o[opt.id] = opt.default;
  return o;
}

/** The decision the game is waiting for. */
export function decision(game, rec) {
  return game.currentDecision(rec.state);
}

function aiDecide(game, rec, aiRng) {
  const p = game.personalities[rec.personality];
  return p.decide(game.view(rec.state, 'ai'), aiRng);
}

/**
 * Run AI-only decisions until the human must act or the game is over.
 * Returns a new record.
 */
export function runAi(game, rec) {
  let r = rec;
  let guard = 0;
  while (!game.isOver(r.state)) {
    const d = game.currentDecision(r.state);
    if (d.who !== 'ai') break;
    if (++guard > 1000) throw new Error('AI loop did not finish');
    const aiRng = makeRng(r.rng.ai);
    const noiseRng = makeRng(r.rng.noise);
    const aiMove = aiDecide(game, r, aiRng);
    const state = game.apply(r.state, { ai: aiMove }, noiseRng);
    r = { ...r, state, rng: { ai: aiRng.state, noise: noiseRng.state } };
  }
  return r;
}

/**
 * Commit the human's move. In simultaneous decisions the AI decides from a
 * view built from the state before the human's move is applied, so it can
 * never see the move. Returns a new record (after any AI-only turns).
 */
export function commitHuman(game, rec, value, { timedOut = false } = {}) {
  const d = game.currentDecision(rec.state);
  if (d.who === 'ai') throw new Error('Not the human\'s turn');
  const aiRng = makeRng(rec.rng.ai);
  const noiseRng = makeRng(rec.rng.noise);
  const move = { human: value, timedOut };
  if (d.who === 'both') move.ai = aiDecide(game, rec, aiRng);
  const state = game.apply(rec.state, move, noiseRng);
  const next = { ...rec, state, rng: { ai: aiRng.state, noise: noiseRng.state } };
  return runAi(game, next);
}

/** Simulate one game with a scripted seat in place of the human. Returns the seat's score. */
export function simulateOnce(game, hidden, options, personalityId, seatFn, seed) {
  let state = game.initialState(clone(hidden), options);
  const aiRng = makeRng(streamSeed(seed, 'ai'));
  const noiseRng = makeRng(streamSeed(seed, 'noise'));
  const seatRng = makeRng(streamSeed(seed, 'setup'));
  const p = game.personalities[personalityId];
  let guard = 0;
  while (!game.isOver(state)) {
    if (++guard > 5000) throw new Error('Simulation did not finish');
    const d = game.currentDecision(state);
    const move = { timedOut: false };
    if (d.who === 'ai') {
      move.ai = p.decide(game.view(state, 'ai'), aiRng);
    } else {
      // The seat decides first, from its own view; the AI never sees it.
      move.human = seatFn(game.view(state, 'human'), seatRng, state);
      if (d.who === 'both') move.ai = p.decide(game.view(state, 'ai'), aiRng);
    }
    state = game.apply(state, move, noiseRng);
  }
  return game.score(state).you;
}

/** Benchmarks: mean score of the textbook and typical seats (01-app-wide.md, 8.2). */
export function benchmarks(game, rec, n = game.benchmarkSims || SIMULATIONS) {
  const out = {};
  for (const [kind, fn] of [['textbook', game.textbookSeat], ['typical', game.typicalSeat]]) {
    let total = 0;
    for (let i = 0; i < n; i++) {
      total += simulateOnce(game, rec.hidden, rec.options, rec.personality, fn, simSeed(rec.seed, kind, i));
    }
    out[kind] = round1(total / n);
  }
  return out;
}

/** Number of completed rounds, for the resume card and history. */
export function roundsPlayed(rec) {
  return (rec.state.rounds || []).length;
}

/** Build the history entry for a finished or abandoned game. */
export function toHistory(game, rec, { status, abandonReason = null, benchmarks: bm = null, lessonCheck = null, now }) {
  const sc = status === 'completed' ? game.score(rec.state) : null;
  return {
    id: rec.id,
    gameId: rec.gameId,
    rulesVersion: rec.rulesVersion,
    appVersion: APP_VERSION,
    startedAt: rec.startedAt,
    endedAt: (now || new Date()).toISOString(),
    status,
    abandonReason: status === 'abandoned' ? abandonReason || 'quit' : null,
    mode: rec.mode,
    difficulty: rec.difficulty,
    options: rec.options,
    seed: rec.seed,
    personality: rec.personality,
    hidden: rec.hidden,
    rounds: rec.state.rounds || [],
    state: rec.state,
    score: sc ? { you: round1(sc.you), ai: round1(sc.ai) } : null,
    outcome: sc ? sc.outcome : null,
    benchmarks: bm,
    revealed: !!rec.revealed,
    revealedRound: rec.revealedRound,
    resumed: !!rec.resumed,
    lessonCheck,
  };
}
