// Test helpers shared by the game tests.
import { startGame, commitHuman, decision, runAi } from '../src/app/engine.js';
import { makeRng } from '../src/lib/rng.js';
import { clone } from '../src/lib/util.js';

/** Start a game with a fixed seed and personality. */
export function start(game, { seed = 12345, personality, options = {}, difficulty = 'hard', mode = 'win', ctx = {} } = {}) {
  return startGame(game, { seed, options, difficulty, mode, ctx: { ...ctx, personality, id: 'test', now: new Date(0) } });
}

/** Play until over, choosing human moves with fn(rec, decision). */
export function playOut(game, rec, fn, { saveEvery = false } = {}) {
  let r = rec;
  let guard = 0;
  while (!game.isOver(r.state)) {
    if (++guard > 5000) throw new Error('did not finish');
    const d = decision(game, r);
    const v = fn(r, d);
    r = commitHuman(game, r, v);
    if (saveEvery) r = JSON.parse(JSON.stringify(r));
  }
  return r;
}

/** Run a personality's decide many times on one view, with consecutive rng states. */
export function rate(decide, view, n, value, seed = 99) {
  const rng = makeRng(seed);
  let k = 0;
  for (let i = 0; i < n; i++) if (decide(clone(view), rng) === value) k++;
  return k / n;
}

export { clone, makeRng, runAi };
