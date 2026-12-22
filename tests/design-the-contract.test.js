import test from 'node:test';
import assert from 'node:assert/strict';
import g from '../src/games/design-the-contract/index.js';
import { CONTRACTS, byContract, SUMMIT } from '../src/games/design-the-contract/rules.js';
import { expertShare } from '../src/games/design-the-contract/ai.js';
import { start, playOut } from './helpers.js';

const signs = (p, contract, u) => g.personalities[p].decide({ hire: 1, contract, history: [], u }, () => 0.5);

test('1. experts sign every contract; honest novices sign only 7 flat and 5 + 3', () => {
  for (const c of CONTRACTS) {
    const ex = signs('honest', c.id, 0.1);
    const nov = signs('honest', c.id, 0.9);
    assert.equal(ex.type, 'expert');
    assert.equal(ex.sign, true, c.id);
    assert.equal(nov.type, 'novice');
    assert.equal(nov.sign, c.id === 'flat7' || c.id === 'b5x3', c.id);
  }
});

test('2. overconfident novices also sign the bonus contracts', () => {
  for (const id of ['b3x6', 'b1x9', 'b0x12']) assert.equal(signs('overconfident', id, 0.9).sign, true, id);
});

test('3. payoffs match section 4', () => {
  const rec = playOut(g, start(g, { personality: 'honest' }), () => 'b3x6');
  for (const r of rec.state.rounds) {
    const c = byContract[r.contract];
    if (!r.signed) assert.deepEqual(r.pay, [0, 0]);
    else if (r.summit) assert.deepEqual(r.pay, [SUMMIT - c.bonus - c.base, c.base + c.bonus]);
    else assert.deepEqual(r.pay, [-c.base, c.base]);
    if (r.signed) assert.equal(r.type, 'expert');
  }
});

test('4. word of mouth share moves by 1 in 10 per contract, between 2 and 8 in 10', () => {
  const h = (ids) => ids.map((contract) => ({ contract }));
  assert.equal(expertShare([]), 0.3);
  assert.equal(Math.round(expertShare(h(['b3x6', 'b1x9'])) * 10), 5);
  assert.equal(expertShare(h(['flat7', 'flat7', 'flat7'])), 0.2);
  assert.equal(expertShare(h(Array(9).fill('b0x12'))), 0.8);
});

test('5. replaying the same moves gives the same result', () => {
  const a = playOut(g, start(g, { personality: 'word-of-mouth' }), () => 'b1x9');
  const b = playOut(g, start(g, { personality: 'word-of-mouth' }), () => 'b1x9', { saveEvery: true });
  assert.deepEqual(a.state.rounds, b.state.rounds);
});
