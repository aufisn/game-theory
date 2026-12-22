import test from 'node:test';
import assert from 'node:assert/strict';
import ug from '../src/games/ultimatum/index.js';
import { typicalAccept, adaptiveOffer } from '../src/games/ultimatum/ai.js';
import { start, playOut, rate } from './helpers.js';
import { decision } from '../src/app/engine.js';

const human = (gift, offer, respond) => (r, d) => (d.kind === 'gift' ? gift : d.kind === 'propose' ? offer : respond);

test('1. round order is dictator, you, AI, you, AI, you, AI', () => {
  const rec = playOut(ug, start(ug, { personality: 'fair' }), human(10, 40, 'accept'));
  assert.deepEqual(rec.state.rounds.map((r) => r.type), ['dictator', 'human', 'ai', 'human', 'ai', 'human', 'ai']);
});

test('2. dictator points never change either score', () => {
  const a = playOut(ug, start(ug, { personality: 'fair', seed: 3 }), human(0, 40, 'accept'));
  const b = playOut(ug, start(ug, { personality: 'fair', seed: 3 }), human(100, 40, 'accept'));
  assert.deepEqual(ug.score(a.state), ug.score(b.state));
  assert.deepEqual(ug.score(a.state), { you: 3 * 60 + 3 * 50, ai: 3 * 40 + 3 * 50, outcome: 'won' });
});

test('3. textbook responder accepts 1 and rejects 0', () => {
  const d = ug.personalities.textbook.decide;
  assert.equal(d({ kind: 'respond', offer: 1, history: [] }), 'accept');
  assert.equal(d({ kind: 'respond', offer: 0, history: [] }), 'reject');
  const rec = playOut(ug, start(ug, { personality: 'textbook' }), human(0, 0, 'accept'));
  assert.ok(rec.state.rounds.filter((r) => r.type === 'human').every((r) => !r.accepted));
  assert.ok(rec.state.rounds.filter((r) => r.type === 'ai').every((r) => r.offer === 1));
});

test('4. typical acceptance of 25 is 0.55 ± 0.01 over 100,000', () => {
  assert.equal(typicalAccept(25), 0.55);
  const r = rate(ug.personalities.typical.decide, { kind: 'respond', offer: 25, history: [] }, 100000, 'accept');
  assert.ok(Math.abs(r - 0.55) <= 0.01, `rate=${r}`);
});

test('5. adaptive proposer offers', () => {
  const h = (list) => ({ kind: 'propose', history: list.map(([offer, accepted]) => ({ proposer: 'me', offer, accepted })) });
  assert.equal(adaptiveOffer(h([[20, true], [10, false]])), 15);
  assert.equal(adaptiveOffer(h([[35, true]])), 25);
  assert.equal(adaptiveOffer(h([[15, false]])), 25);
  assert.equal(adaptiveOffer(h([])), 30);
});

test('6. inputs "", "7.5", "-3", "101" rejected; "0" and "100" accepted', () => {
  const rec = start(ug, { personality: 'fair' });
  for (const bad of ['', '7.5', '-3', '101', 'abc']) {
    const v = ug.validate(rec.state, bad);
    assert.equal(v.ok, false, bad);
    assert.equal(v.message, 'Enter a whole number from 0 to 100.');
  }
  assert.deepEqual(ug.validate(rec.state, '0'), { ok: true, value: 0 });
  assert.deepEqual(ug.validate(rec.state, '100'), { ok: true, value: 100 });
});

test('timeouts: gift 50, offer 50, respond accept', () => {
  let rec = start(ug, { personality: 'fair' });
  assert.equal(ug.timeoutMove(rec.state), 50);
  rec = playOut(ug, rec, human(10, 40, 'accept'));
  const s = ug.initialState();
  s.rounds.push({ n: 1, type: 'dictator' }, { n: 2, type: 'human' });
  s.pending = 50;
  assert.equal(ug.timeoutMove(s), 'accept');
});

test('reload mid-game gives the same result for every personality', () => {
  for (const p of Object.keys(ug.personalities)) {
    const a = playOut(ug, start(ug, { personality: p, seed: 9 }), human(20, 15, 'reject'));
    const b = playOut(ug, start(ug, { personality: p, seed: 9 }), human(20, 15, 'reject'), { saveEvery: true });
    assert.deepEqual(a.state, b.state, p);
    assert.equal(decision(ug, start(ug, { personality: p })).kind, 'gift');
  }
});

test('dictator round says why it is there, and the debrief sets the gift beside your offers', () => {
  const rec0 = start(ug, { personality: 'typical' });
  assert.match(decision(ug, rec0).note, /what you give when the AI can't say no/);
  const rec = playOut(ug, rec0, (r, d) => (d.kind === 'gift' ? '10' : d.kind === 'propose' ? '40' : 'accept'));
  const html = ug.debrief(rec.state, { personality: 'typical' }).details;
  assert.match(html, /you offered 40 on average, 30 more than you gave/);
});
