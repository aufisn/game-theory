import test from 'node:test';
import assert from 'node:assert/strict';
import g from '../src/games/bridge-toll/index.js';
import { bridgePay } from '../src/games/bridge-toll/rules.js';
import { start, playOut } from './helpers.js';
import { benchmarks } from '../src/app/engine.js';

// Plays one fixed plan: 'build' builds at once, 'deal' asks then builds only if signed, 'skip' stays out.
const planner = (plan) => (rec, d) => {
  const v = typeof plan === 'function' ? plan(rec) : plan;
  if (d.kind === 'plan') return v;
  return rec.state.deal === 'signed' ? 'build' : v === 'dealBuild' ? 'build' : 'skip';
};

test('1. payoffs match section 4', () => {
  assert.deepEqual(bridgePay('none', false, null), [0, 0]);
  assert.deepEqual(bridgePay('refused', false, null), [-0.5, 0]);
  assert.deepEqual(bridgePay('none', true, 'fair'), [1, 3]);
  assert.deepEqual(bridgePay('none', true, 'greedy'), [-2, 5]);
  assert.deepEqual(bridgePay('signed', true, 'fair'), [0.5, 3]);
});

test('2. Toll grabber signs every ask and is greedy on every unprotected build; textbook scores 3', () => {
  const asked = playOut(g, start(g, { personality: 'grabber' }), planner('deal'));
  assert.ok(asked.state.rounds.every((r) => r.deal === 'signed' && r.built && r.toll === 'fair'));
  assert.equal(g.score(asked.state).you, 3);
  const trusted = playOut(g, start(g, { personality: 'grabber' }), planner('build'));
  assert.ok(trusted.state.rounds.every((r) => r.toll === 'greedy'));
  const b = benchmarks(g, { ...start(g, { personality: 'grabber' }), personality: 'grabber' }, 20);
  assert.equal(b.textbook, 3);
});

test('3. Fair until the last bridge refuses deals, fair on 1 to 5, greedy on 6', () => {
  const asked = playOut(g, start(g, { personality: 'last-bridge' }), planner('dealBuild'));
  assert.ok(asked.state.rounds.every((r) => r.deal === 'refused'));
  const rec = playOut(g, start(g, { personality: 'last-bridge' }), planner('build'));
  assert.deepEqual(rec.state.rounds.map((r) => r.toll), ['fair', 'fair', 'fair', 'fair', 'fair', 'greedy']);
});

test('4. Tester signs only after you walk away; fair on the first unprotected build, greedy after', () => {
  const early = playOut(g, start(g, { personality: 'tester' }), planner('dealBuild'));
  assert.equal(early.state.rounds[0].deal, 'refused');
  assert.deepEqual(early.state.rounds.slice(0, 3).map((r) => r.toll), ['fair', 'greedy', 'greedy']);
  // Skip bridge 1, then ask on every later bridge.
  const later = playOut(g, start(g, { personality: 'tester' }), planner((r) => (r.state.rounds.length === 0 ? 'skip' : 'deal')));
  assert.ok(later.state.rounds.slice(1).every((r) => r.deal === 'signed'));
});

test('5. replaying the same moves gives the same result', () => {
  const a = playOut(g, start(g, { personality: 'tester' }), planner('build'));
  const b = playOut(g, start(g, { personality: 'tester' }), planner('build'), { saveEvery: true });
  assert.deepEqual(a.state.rounds, b.state.rounds);
});
