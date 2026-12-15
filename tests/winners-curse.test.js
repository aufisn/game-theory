import test from 'node:test';
import assert from 'node:assert/strict';
import wc from '../src/games/winners-curse/index.js';
import { deal, expected, initialState, apply, validate } from '../src/games/winners-curse/rules.js';
import { start, playOut } from './helpers.js';
import { benchmarks } from '../src/app/engine.js';
import { makeRng, randInt } from '../src/lib/rng.js';

test('1. offer 60, V 40: accepted, you 0, seller 20', () => assert.deepEqual(deal(60, 40), [0, 20, true]));
test('2. offer 60, V 61: rejected, both 0', () => assert.deepEqual(deal(60, 61), [0, 0, false]));
test('3. offer 50, V 50: accepted, you 25', () => assert.deepEqual(deal(50, 50), [25, 0, true]));
test('4. offer 0, V 0: accepted, both 0', () => assert.deepEqual(deal(0, 0), [0, 0, true]));

test('5. mean result of offering 60 over 1,000,000 deals is −9.06 ± 0.05', () => {
  const rng = makeRng(31337);
  let t = 0;
  const N = 1000000;
  for (let i = 0; i < N; i++) t += deal(60, randInt(rng, 0, 100))[0];
  assert.ok(Math.abs(t / N + 9.06) <= 0.05, `mean=${t / N}`);
  assert.ok(Math.abs(expected(60) + 9.06) < 0.01);
  assert.equal(expected(100), -25);
});

test('6. the textbook benchmark is exactly 0', () => {
  for (let seed = 1; seed <= 5; seed++) assert.equal(benchmarks(wc, start(wc, { personality: 'seller', seed }), 100).textbook, 0);
});

test('7. difficulty does not apply', () => {
  assert.equal(wc.noDifficulty, true);
  assert.equal(start(wc, { seed: 2 }).difficulty, 'none');
  assert.equal(start(wc, { seed: 2 }).personality, 'seller');
});

test('timeout records no offer, scores 0, and is not an offer of 0', () => {
  let s = initialState({ values: [0, 10, 20, 30, 40, 50, 60, 70] });
  s = apply(s, { human: wc.timeoutMove(s), timedOut: true });
  assert.deepEqual(s.rounds[0], { n: 1, offer: null, value: 0, accepted: false, pay: [0, 0], timedOut: true });
  s = apply(s, { human: 0 });
  assert.equal(s.rounds[1].accepted, false);
});

test('input validation, values fixed at setup, outcome not comparable', () => {
  const s = initialState({ values: [1, 2, 3, 4, 5, 6, 7, 8] });
  for (const bad of ['', '7.5', '-3', '101', 'x']) assert.equal(validate(s, bad).message, 'Enter a whole number from 0 to 100.');
  assert.deepEqual(validate(s, '100'), { ok: true, value: 100 });
  const a = playOut(wc, start(wc, { seed: 8 }), () => 60);
  const b = playOut(wc, start(wc, { seed: 8 }), () => 60, { saveEvery: true });
  assert.deepEqual(a.state, b.state);
  assert.equal(wc.score(a.state).outcome, 'na');
});
