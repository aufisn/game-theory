import test from 'node:test';
import assert from 'node:assert/strict';
import ht from '../src/games/hotelling/index.js';
import { revenue, priceEquilibrium, bestSpotPhase1, bestSpotPhase2 } from '../src/games/hotelling/calc.js';
import { initialState, apply } from '../src/games/hotelling/rules.js';
import { start, playOut } from './helpers.js';
import * as engine from '../src/app/engine.js';

test('1. every reference value in section 4', () => {
  assert.deepEqual(revenue(5, 5), [5.5, 5.5]);
  assert.deepEqual(revenue(4, 5), [5, 6]);
  assert.deepEqual(revenue(5, 5, 1, 1), [5.5, 5.5]);
  assert.deepEqual(revenue(5, 5, 2, 3), [22, 0]);
  assert.deepEqual(revenue(2, 8, 3, 3), [16.5, 16.5]);
  assert.deepEqual(revenue(2, 8, 2, 3), [13, 13.5]);
});

test('2. price equilibria: 5/5 Low-Low, 2/8 High-High, 0/3 none', () => {
  assert.deepEqual(priceEquilibrium(5, 5), [1, 1]);
  assert.deepEqual(priceEquilibrium(2, 8), [3, 3]);
  assert.equal(priceEquilibrium(0, 3), null);
  for (const [a, b] of [[0, 3], [1, 4], [6, 9], [7, 10]]) {
    assert.equal(priceEquilibrium(a, b), null);
    assert.equal(priceEquilibrium(b, a), null);
  }
});

test('3. phase 2 best spot against 5 is 2, earning 12 against 21', () => {
  assert.equal(bestSpotPhase2(5), 2);
  assert.deepEqual(revenue(2, 5, 3, 3), [12, 21]);
});

test('4. phase 1 best spot against 5 is 5', () => assert.equal(bestSpotPhase1(5), 5));

test("5. the AI's spot and price never depend on yours in the same step", () => {
  for (const p of Object.keys(ht.personalities)) {
    for (let seed = 1; seed <= 15; seed++) {
      let r = start(ht, { personality: p, seed });
      while (!ht.isOver(r.state)) {
        const d = engine.decision(ht, r);
        const opts = d.kind === 'spot' ? [0, 10] : [1, 3];
        const a = engine.commitHuman(ht, r, opts[0]);
        const b = engine.commitHuman(ht, r, opts[1]);
        const pick = (x) => (x.state.step === 'price' ? x.state.spots.ai : d.kind === 'spot' ? x.state.rounds.at(-1).spot.ai : x.state.rounds.at(-1).price.ai);
        assert.equal(pick(a), pick(b), `${p} seed ${seed} round ${r.state.rounds.length + 1} ${d.kind}`);
        r = a;
      }
    }
  }
});

test('6. a reload during the price step keeps both spots', () => {
  let s = initialState();
  for (let i = 0; i < 5; i++) s = apply(s, { human: 5, ai: 5 });
  s = apply(s, { human: 2, ai: 8 });
  assert.equal(s.step, 'price');
  const saved = JSON.parse(JSON.stringify(s));
  assert.deepEqual(saved.spots, { human: 2, ai: 8 });
  assert.equal(ht.currentDecision(saved).kind, 'price');
  s = apply(saved, { human: 3, ai: 3 });
  assert.deepEqual(s.rounds[5].pay, [16.5, 16.5]);
});

test('timeouts keep previous spot and price (5 and Medium at first)', () => {
  let s = initialState();
  assert.equal(ht.timeoutMove(s), 5);
  s = apply(s, { human: 3, ai: 5 });
  assert.equal(ht.timeoutMove(s), 3);
  for (let i = 0; i < 4; i++) s = apply(s, { human: 3, ai: 5 });
  s = apply(s, { human: 3, ai: 7 });
  assert.equal(ht.timeoutMove(s), 2);
  s = apply(s, { human: 1, ai: 3 });
  s = apply(s, { human: 3, ai: 7 });
  assert.equal(ht.timeoutMove(s), 1);
});

test('full games and reload stability for every personality', () => {
  for (const p of Object.keys(ht.personalities)) {
    const fn = (r, d) => (d.kind === 'spot' ? 3 : 2);
    const a = playOut(ht, start(ht, { personality: p, seed: 6 }), fn);
    const b = playOut(ht, start(ht, { personality: p, seed: 6 }), fn, { saveEvery: true });
    assert.deepEqual(a.state, b.state, p);
    assert.equal(a.state.rounds.length, 10);
  }
});
