import test from 'node:test';
import assert from 'node:assert/strict';
import pd from '../src/games/prisoners-dilemma/index.js';
import { drawLength, payoff } from '../src/games/prisoners-dilemma/rules.js';
import { makeRng, streamSeed } from '../src/lib/rng.js';
import { start, playOut } from './helpers.js';
import { benchmarks, commitHuman } from '../src/app/engine.js';

test('1. payoff table matches section 4', () => {
  assert.deepEqual(payoff('C', 'C'), [3, 3]);
  assert.deepEqual(payoff('C', 'D'), [0, 5]);
  assert.deepEqual(payoff('D', 'C'), [5, 0]);
  assert.deepEqual(payoff('D', 'D'), [1, 1]);
});

test('2. game length L: 5..30, P(L=5)≈0.10, mean≈13.35', () => {
  const rng = makeRng(2024);
  const N = 100000;
  let five = 0;
  let total = 0;
  let min = 99;
  let max = 0;
  for (let i = 0; i < N; i++) {
    const L = drawLength(rng);
    if (L === 5) five++;
    total += L;
    min = Math.min(min, L);
    max = Math.max(max, L);
  }
  assert.ok(min >= 5 && max <= 30);
  assert.ok(Math.abs(five / N - 0.1) <= 0.005, `P(L=5)=${five / N}`);
  assert.ok(Math.abs(total / N - 13.35) <= 0.1, `mean=${total / N}`);
});

test('setup is deterministic for a fixed seed', () => {
  const a = pd.setup(makeRng(streamSeed(7, 'setup')), {});
  const b = pd.setup(makeRng(streamSeed(7, 'setup')), {});
  assert.deepEqual(a, b);
});

function forceLength(rec, L) {
  return { ...rec, hidden: { L }, state: { ...rec.state, L } };
}

test('3. tit-for-tat against C, D, D, C plays C, C, D, D', () => {
  let rec = forceLength(start(pd, { personality: 'tit-for-tat' }), 10);
  for (const m of ['C', 'D', 'D', 'C']) rec = commitHuman(pd, rec, m);
  assert.deepEqual(rec.state.rounds.map((r) => r.ai.exec), ['C', 'C', 'D', 'D']);
});

test('4. grim trigger never cooperates after the first player defection', () => {
  for (let seed = 1; seed < 200; seed++) {
    const rng = makeRng(seed);
    let rec = forceLength(start(pd, { seed, personality: 'grim-trigger' }), 30);
    rec = playOut(pd, rec, () => (rng() < 0.3 ? 'D' : 'C'));
    const rs = rec.state.rounds;
    const firstD = rs.findIndex((r) => r.human.exec === 'D');
    if (firstD >= 0) for (let i = firstD + 1; i < rs.length; i++) assert.equal(rs[i].ai.exec, 'D');
  }
});

test('5. mistake flip rate is 0.05 when on and exactly 0 when off', () => {
  let flips = 0;
  let moves = 0;
  let offFlips = 0;
  for (let seed = 1; moves < 100000; seed++) {
    let rec = forceLength(start(pd, { seed, personality: 'always-defect', options: { mistakes: 'on' } }), 30);
    rec = playOut(pd, rec, () => 'C');
    for (const r of rec.state.rounds) {
      moves += 2;
      flips += (r.human.flipped ? 1 : 0) + (r.ai.flipped ? 1 : 0);
    }
    let off = forceLength(start(pd, { seed, personality: 'always-defect', options: { mistakes: 'off' } }), 30);
    off = playOut(pd, off, () => 'C');
    for (const r of off.state.rounds) offFlips += (r.human.flipped ? 1 : 0) + (r.ai.flipped ? 1 : 0);
  }
  assert.ok(Math.abs(flips / moves - 0.05) <= 0.003, `flip rate ${flips / moves}`);
  assert.equal(offFlips, 0);
});

test('6. reload after round 7 of a 12-round game gives the same AI moves', () => {
  for (const personality of Object.keys(pd.personalities)) {
    const human = ['C', 'D', 'C', 'C', 'D', 'D', 'C', 'C', 'D', 'C', 'C', 'D'];
    let a = forceLength(start(pd, { seed: 99, personality, options: { mistakes: 'on' } }), 12);
    let b = JSON.parse(JSON.stringify(a));
    for (const m of human) a = commitHuman(pd, a, m);
    for (let i = 0; i < 12; i++) {
      b = commitHuman(pd, b, human[i]);
      if (i === 6) b = JSON.parse(JSON.stringify(b)); // save and reload
    }
    assert.equal(a.state.rounds.length, 12);
    assert.deepEqual(b.state.rounds, a.state.rounds, personality);
  }
});

test('7. the AI view for round n has nothing about the player\'s round n move', () => {
  const rec = forceLength(start(pd, { personality: 'adaptive' }), 10);
  const r2 = commitHuman(pd, rec, 'D');
  const v = pd.aiView(r2.state);
  assert.equal(v.opp.length, 1);
  assert.equal(v.round, 2);
  assert.ok(!('human' in v));
  // The view is a function of the state only; the pending human move is not part of state.
  assert.deepEqual(pd.aiView(r2.state), v);
});

test('end conditions: never before 5 or after 30', () => {
  for (let seed = 1; seed < 300; seed++) {
    const rec = playOut(pd, start(pd, { seed, personality: 'typical' }), () => 'C');
    const n = rec.state.rounds.length;
    assert.ok(n >= 5 && n <= 30);
    assert.equal(n, rec.hidden.L);
  }
});

test('adaptive classification', async () => {
  const { classify } = await import('../src/games/prisoners-dilemma/ai.js');
  assert.equal(classify({ opp: ['D', 'D', 'D', 'C'], my: ['C', 'D', 'D', 'D'] }), 'defector');
  assert.equal(classify({ opp: ['C', 'C', 'C', 'C', 'C'], my: ['D', 'C', 'D', 'C', 'C'] }), 'pushover');
  assert.equal(classify({ opp: ['C', 'C', 'D', 'C'], my: ['C', 'D', 'C', 'C'] }), 'reciprocator');
});

test('benchmarks: textbook vs always-defect equals L, and finish fast', () => {
  const rec = forceLength(start(pd, { personality: 'always-defect' }), 12);
  const t0 = performance.now();
  const bm = benchmarks(pd, rec);
  const ms = performance.now() - t0;
  assert.equal(bm.textbook, 12);
  assert.ok(ms < 500, `${ms} ms`);
});
