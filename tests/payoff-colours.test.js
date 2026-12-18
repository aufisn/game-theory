import test from 'node:test';
import assert from 'node:assert/strict';
import { outcomeClasses, safestRow, payoffTable } from '../src/games/shared.js';

const CHICKEN = [[[0, 0], [-1, 1]], [[1, -1], [-10, -10]]];
const PD = [[[3, 3], [0, 5]], [[5, 0], [1, 1]]];
const STAG = [[[4, 4], [0, 3]], [[3, 0], [3, 3]]];

test('one colour rule: worst, better for you, better for the AI, even', () => {
  assert.deepEqual(outcomeClasses(CHICKEN), [['even', 'ai'], ['you', 'worst']]);
  assert.deepEqual(outcomeClasses(PD), [['even', 'worst'], ['you', 'even']]);
  assert.deepEqual(outcomeClasses(STAG), [['even', 'worst'], ['you', 'even']]);
});

test('safest move is the row whose worst outcome is least bad', () => {
  assert.equal(safestRow(CHICKEN), 0);
  assert.equal(safestRow(PD), 1);
  assert.equal(safestRow(STAG), 1);
});

test('table shows the tag once, a word in every cell, and a key with only the colours used', () => {
  const h = payoffTable({ youLabels: ['A', 'B'], aiLabels: ['X', 'Y'], cells: PD, highlight: [0, 0] });
  assert.equal((h.match(/Safest move/g) || []).length, 1);
  assert.equal((h.match(/class="sr-only"/g) || []).length, 4);
  assert.match(h, /class="oc-even hl"/);
  const key = h.slice(h.indexOf('payoff-key'));
  assert.match(key, /Worst for you/);
  assert.match(key, /Better for you/);
  assert.match(key, /Even/);
  assert.doesNotMatch(key, /Better for the AI/);
});
