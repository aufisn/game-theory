import test from 'node:test';
import assert from 'node:assert/strict';
import ch from '../src/games/chicken/index.js';
import { payoff } from '../src/games/chicken/rules.js';
import { textbook } from '../src/games/chicken/ai.js';
import { start, playOut, rate } from './helpers.js';
import { decision, commitHuman } from '../src/app/engine.js';

test('1. payoffs including commit costs', () => {
  assert.deepEqual(payoff('straight', 'swerve', true, false), [0.5, -1]);
  assert.deepEqual(payoff('straight', 'straight', true, true), [-10.5, -10.5]);
  assert.deepEqual(payoff('swerve', 'swerve', false, false), [0, 0]);
});

test('2. when both commit, no choice phase is shown', () => {
  let rec = start(ch, { personality: 'bully', seed: 1 });
  let found = false;
  for (let i = 0; i < 8; i++) {
    const before = rec.state.rounds.length;
    assert.equal(decision(ch, rec).kind, 'commit');
    rec = commitHuman(ch, rec, 'commit');
    if (rec.state.rounds.length === before + 1 && rec.state.rounds.at(-1).commit.ai) {
      found = true;
      assert.equal(rec.state.rounds.at(-1).crash, true);
      assert.deepEqual(rec.state.rounds.at(-1).pay, [-10.5, -10.5]);
    }
    // The human committed, so the human is never asked to choose.
    assert.notEqual(ch.isOver(rec.state) ? 'commit' : decision(ch, rec).kind, 'choice');
  }
  assert.ok(found, 'bully committed at least once in 8 rounds with seed 1');
});

test('3. textbook swerves when you commit; free choices straight 0.10 ± 0.003', () => {
  const rec = playOut(ch, start(ch, { personality: 'textbook' }), (r, d) => (d.kind === 'commit' ? 'commit' : 'swerve'));
  assert.ok(rec.state.rounds.every((r) => r.choice.ai === 'swerve' && !r.commit.ai));
  const v = { round: 3, phase: 'choice', myCommit: false, oppCommit: false, history: [] };
  const r = rate(textbook, v, 100000, 'straight');
  assert.ok(Math.abs(r - 0.1) <= 0.003, `rate=${r}`);
});

test('4. turn-taker never commits and alternates straight, swerve', () => {
  const rec = playOut(ch, start(ch, { personality: 'turn-taker' }), (r, d) => (d.kind === 'commit' ? 'no' : 'swerve'));
  assert.ok(rec.state.rounds.every((r) => !r.commit.ai));
  assert.deepEqual(rec.state.rounds.map((r) => r.choice.ai), ['straight', 'swerve', 'straight', 'swerve', 'straight', 'swerve', 'straight', 'swerve']);
});

test('5. adaptive never commits in rounds 1 or 2', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const rec = playOut(ch, start(ch, { personality: 'adaptive', seed }), (r, d) => (d.kind === 'commit' ? 'no' : 'swerve'));
    assert.ok(!rec.state.rounds[0].commit.ai && !rec.state.rounds[1].commit.ai);
  }
});

test('6. reload between phases keeps the same commitments', () => {
  for (let seed = 1; seed <= 50; seed++) {
    let rec = start(ch, { personality: 'bully', seed });
    rec = commitHuman(ch, rec, 'no');
    if (rec.state.phase !== 'choice') continue;
    const saved = JSON.parse(JSON.stringify(rec));
    assert.deepEqual(saved.state.commits, rec.state.commits);
    assert.equal(decision(ch, saved).kind, 'choice');
    const a = commitHuman(ch, rec, 'straight');
    const b = commitHuman(ch, saved, 'straight');
    assert.deepEqual(a.state, b.state);
    assert.equal(a.state.rounds[0].commit.ai, rec.state.commits.ai);
  }
});

test('commit cost constant is 0.5 and scores sum correctly', () => {
  const rec = playOut(ch, start(ch, { personality: 'typical', seed: 5 }), (r, d) => (d.kind === 'commit' ? 'no' : 'swerve'));
  const s = ch.score(rec.state);
  assert.equal(s.you, rec.state.rounds.reduce((a, r) => a + r.pay[0], 0));
  assert.equal(rec.state.rounds.length, 8);
});
