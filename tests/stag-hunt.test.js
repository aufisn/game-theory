import test from 'node:test';
import assert from 'node:assert/strict';
import sh from '../src/games/stag-hunt/index.js';
import { payoff } from '../src/games/stag-hunt/rules.js';
import { adaptiveP, typical } from '../src/games/stag-hunt/ai.js';
import { start, playOut, rate } from './helpers.js';
import { benchmarks } from '../src/app/engine.js';

test('1. payoffs match section 4', () => {
  assert.deepEqual(payoff('S', 'S'), [4, 4]);
  assert.deepEqual(payoff('S', 'H'), [0, 3]);
  assert.deepEqual(payoff('H', 'S'), [3, 0]);
  assert.deepEqual(payoff('H', 'H'), [3, 3]);
});

test('2. Cautious picks hare every round; textbook benchmark is exactly 30', () => {
  const rec = playOut(sh, start(sh, { personality: 'cautious' }), () => 'S');
  assert.ok(rec.state.rounds.every((r) => r.ai === 'H'));
  assert.equal(rec.state.rounds.length, 10);
  for (const p of Object.keys(sh.personalities)) {
    const b = benchmarks(sh, { ...start(sh, { personality: p }), personality: p }, 50);
    assert.equal(b.textbook, 30, p);
  }
});

test('3. Mirror against S,H,H,S plays S,S,H,H', () => {
  const seq = ['S', 'H', 'H', 'S'];
  let i = 0;
  const rec = playOut(sh, start(sh, { personality: 'mirror' }), () => seq[i++ % 4]);
  assert.deepEqual(rec.state.rounds.slice(0, 4).map((r) => r.ai), ['S', 'S', 'H', 'H']);
});

test('4. Adaptive: 7 of 8 stags gives p=0.8 → stag; 5 of 8 gives p=0.6 → hare', () => {
  const v7 = { round: 9, opp: ['S', 'S', 'S', 'H', 'S', 'S', 'S', 'S'], mine: [] };
  const v5 = { round: 9, opp: ['S', 'H', 'S', 'H', 'S', 'H', 'S', 'S'], mine: [] };
  assert.equal(adaptiveP(v7), 0.8);
  assert.equal(adaptiveP(v5), 0.6);
  assert.equal(sh.personalities.adaptive.decide(v7, () => 0.5), 'S');
  assert.equal(sh.personalities.adaptive.decide(v5, () => 0.5), 'H');
});

test('5. typical hunter first-round stag rate 0.60 ± 0.005 over 100,000', () => {
  const r = rate(typical, { round: 1, opp: [], mine: [] }, 100000, 'S');
  assert.ok(Math.abs(r - 0.6) <= 0.005, `rate=${r}`);
});

test('reload mid-game gives the same result', () => {
  for (const p of Object.keys(sh.personalities)) {
    const moves = ['S', 'H', 'S', 'S', 'H', 'S', 'S', 'S', 'H', 'S'];
    let i = 0;
    const a = playOut(sh, start(sh, { personality: p, seed: 77 }), () => moves[i++]);
    i = 0;
    const b = playOut(sh, start(sh, { personality: p, seed: 77 }), () => moves[i++], { saveEvery: true });
    assert.deepEqual(a.state, b.state, p);
  }
});
