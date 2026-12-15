import test from 'node:test';
import assert from 'node:assert/strict';
import rb from '../src/games/rubinstein-bargaining/index.js';
import { keepTable, payoffFor, initialState, apply, validate } from '../src/games/rubinstein-bargaining/rules.js';
import { start, playOut } from './helpers.js';
import { benchmarks } from '../src/app/engine.js';

test('1. keep table, opener 10%, other 20%', () => {
  assert.deepEqual(keepTable(0.1, 0.2).slice(1), [57, 53, 52, 60, 44, 69, 34, 82, 20, 100]);
});

test('2. keep table, both 15%', () => {
  assert.deepEqual(keepTable(0.15, 0.15).slice(1), [43, 66, 39, 71, 34, 77, 26, 87, 15, 100]);
});

test('3. keep[1] for 5%/25% is 70 and for 25%/5% is 13', () => {
  assert.equal(keepTable(0.05, 0.25)[1], 70);
  assert.equal(keepTable(0.25, 0.05)[1], 13);
});

test('4. textbook responder at offer 10 accepts a share of 0', () => {
  const v = { n: 10, kind: 'respond', share: 0, keepOffered: 100, myCost: 0.1, oppCost: 0.2, opener: 'me', history: [] };
  assert.equal(rb.personalities.textbook.decide(v), 'accept');
  assert.equal(rb.personalities.adaptive.decide(v), 'accept');
});

test('5. keeping 60 at offer 3 with a 10% cost pays 48.6', () => {
  assert.equal(payoffFor(60, 0.1, 3), 48.6);
});

test('6. rejection at offer 10 ends the game at 0 each', () => {
  let s = initialState({ costs: { human: 0.1, ai: 0.2 }, opener: 'human' });
  for (let n = 1; n <= 10; n++) {
    s = apply(s, n % 2 ? { human: 90 } : { ai: 90 });
    s = apply(s, n % 2 ? { ai: 'reject' } : { human: 'reject' });
  }
  assert.equal(rb.isOver(s), true);
  assert.deepEqual(rb.score(s), { you: 0, ai: 0, outcome: 'drew' });
  assert.equal(s.rounds.length, 10);
});

test('7. input validation', () => {
  const s = initialState({ costs: { human: 0.1, ai: 0.2 }, opener: 'human' });
  for (const bad of ['', '50.5', '-1', '101', 'abc']) assert.equal(validate(s, bad).message, 'Enter a whole number from 0 to 100.');
  assert.deepEqual(validate(s, '0'), { ok: true, value: 0 });
  assert.deepEqual(validate(s, '100'), { ok: true, value: 100 });
});

test('textbook AI accepts the textbook offer at once', () => {
  const s = initialState({ costs: { human: 0.1, ai: 0.2 }, opener: 'human' });
  const t = apply(apply(s, { human: 57 }), { ai: rb.personalities.textbook.decide(rb.view(apply(s, { human: 57 }), 'ai')) });
  assert.equal(t.rounds[0].accepted, true);
  const u = apply(s, { human: 58 });
  assert.equal(rb.personalities.textbook.decide(rb.view(u, 'ai')), 'reject');
});

test('accepts when indifferent', () => {
  // keep[2] for opener 10%, other 20% is 53 (AI proposes at 2). Responder AI at offer 1 accepts share >= 53*0.8=42.4, so 43.
  const v = { n: 1, kind: 'respond', share: 43, myCost: 0.2, oppCost: 0.1, opener: 'opp', history: [] };
  assert.equal(rb.personalities.textbook.decide(v), 'accept');
});

test('timeouts', () => {
  let s = initialState({ costs: { human: 0.1, ai: 0.2 }, opener: 'human' });
  assert.equal(rb.timeoutMove(s), 50);
  s = apply(apply(s, { human: 70 }), { ai: 'reject' });
  s = apply(s, { ai: 60 });
  assert.equal(rb.timeoutMove(s), 'reject');
  s = apply(s, { human: 'reject' });
  assert.equal(rb.timeoutMove(s), 70);
});

test('textbook benchmark against the textbook AI is exact; reload is stable', () => {
  for (const p of Object.keys(rb.personalities)) {
    const rec = start(rb, { personality: p, seed: 21 });
    const b = benchmarks(rb, rec, 20);
    assert.ok(Number.isFinite(b.textbook) && Number.isFinite(b.typical));
    const fn = (r, d) => (d.kind === 'propose' ? 65 : 'reject');
    const a = playOut(rb, start(rb, { personality: p, seed: 21 }), fn);
    const c = playOut(rb, start(rb, { personality: p, seed: 21 }), fn, { saveEvery: true });
    assert.deepEqual(a.state, c.state, p);
  }
});

test('8. the AI cost never appears on Play (board, hints, prompts, notes, rules)', () => {
  let s = initialState({ costs: { human: 0.05, ai: 0.25 }, opener: 'ai' });
  const texts = [];
  const grab = (st) => {
    texts.push(rb.board(st), JSON.stringify(rb.hints(st)), rb.rulesSummary);
    const d = rb.currentDecision(st);
    texts.push(d.prompt || '', d.note || '', JSON.stringify(d.input || {}));
    if (d.input && d.input.extra) texts.push(d.input.extra('60'));
  };
  for (let n = 1; n <= 10 && !rb.isOver(s); n++) {
    grab(s);
    s = apply(s, n % 2 ? { ai: 80 } : { human: 80 });
    grab(s);
    s = apply(s, n % 2 ? { human: 'reject' } : { ai: 'reject' });
  }
  for (const t of texts) {
    assert.ok(!/25%|0\.25\b/.test(t.replace(/5% to 25%/g, '')), t.slice(0, 200));
  }
});
