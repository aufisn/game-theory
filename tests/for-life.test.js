import test from 'node:test';
import assert from 'node:assert/strict';
import { FOR_LIFE, forLife } from '../src/games/for-life.js';
import { byId } from '../src/app/registry.js';

const BANNED = /\b(energy|oil|gas|mining|minister|ministry|government)\b/i;

test('every game has a For life principle and everyday example, in plain words', () => {
  for (const id of Object.keys(byId)) {
    const f = FOR_LIFE[id];
    assert.ok(f, `missing For life for ${id}`);
    for (const t of [f.principle, f.example]) {
      assert.ok(t.length > 40 && t.length < 320, `${id}: length ${t.length}`);
      assert.doesNotMatch(t, BANNED, id);
      assert.doesNotMatch(t, /[—–]/, `${id}: no dashes`);
    }
  }
});

test('the line on this game reads the game state', () => {
  const pd = { rounds: [
    { n: 1, human: { exec: 'C' }, ai: { exec: 'C' } },
    { n: 2, human: { exec: 'C' }, ai: { exec: 'D' } },
    { n: 3, human: { exec: 'C' }, ai: { exec: 'C' } },
  ] };
  assert.equal(forLife('prisoners-dilemma', pd).tie, 'Trust broke in round 2, when the AI defected. You were both cooperating again by round 3.');
  assert.equal(forLife('stag-hunt', { rounds: [{ human: 'S', ai: 'S' }, { human: 'H', ai: 'S' }] }).tie, 'You both hunted stag in 1 of 2 rounds.');
  assert.equal(forLife('ultimatum', { rounds: [{ type: 'human', accepted: false }, { type: 'ai', accepted: true }] }).tie, '1 of your offers was turned down, and both sides got nothing for it.');
  assert.equal(forLife('rubinstein-bargaining', { costs: { human: 0.25, ai: 0.1 }, deal: null }).tie, 'Each rejection cost you 25% and the AI 10%, so the AI could afford to wait longer. No deal was made, so you both got 0.');
});

test('an empty or odd state gives no line, never an error', () => {
  for (const id of Object.keys(FOR_LIFE)) {
    assert.equal(forLife(id, {}).tie, '');
    assert.equal(typeof forLife(id, { rounds: [{}] }).tie, 'string');
  }
});
