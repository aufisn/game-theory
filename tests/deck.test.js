import test from 'node:test';
import assert from 'node:assert/strict';
import { wrapIndex, startIndex, swipeStep, keyTarget, SWIPE } from '../src/app/deck.js';
import { GAME_ORDER } from '../src/app/registry.js';

// Owner's ask 22 Dec: Home shows one game card at a time, swiped left and right.
test('the deck wraps from the last game to the first and back', () => {
  assert.equal(wrapIndex(14, 14), 0);
  assert.equal(wrapIndex(-1, 14), 13);
  assert.equal(wrapIndex(5, 14), 5);
});

test('the deck opens on the last card viewed, or the first game', () => {
  assert.equal(startIndex(GAME_ORDER, 'oasis-auction'), GAME_ORDER.indexOf('oasis-auction'));
  assert.equal(startIndex(GAME_ORDER, null), 0);
  assert.equal(startIndex(GAME_ORDER, 'no-such-game'), 0);
});

test('a swipe left goes to the next card, right to the previous, short swipes stay', () => {
  assert.equal(swipeStep(-SWIPE), 1);
  assert.equal(swipeStep(SWIPE + 30), -1);
  assert.equal(swipeStep(SWIPE - 1), 0);
  assert.equal(swipeStep(-10), 0);
});

test('arrow keys move through the deck; Home and End jump to the ends', () => {
  assert.equal(keyTarget('ArrowRight', 13, 14), 0);
  assert.equal(keyTarget('ArrowLeft', 0, 14), 13);
  assert.equal(keyTarget('Home', 7, 14), 0);
  assert.equal(keyTarget('End', 2, 14), 13);
  assert.equal(keyTarget('Enter', 2, 14), null);
});

test('the deck covers all sixteen games', () => {
  assert.equal(GAME_ORDER.length, 16);
});

test('name strip centres the current name, measured from the strip itself', async () => {
  const { stripScroll } = await import('../src/app/deck.js');
  // Name 600px into the strip's view, 100 wide, strip 400 wide, already scrolled 50.
  assert.equal(stripScroll(50, 600, 100, 400), 500);
  // A name near the start never scrolls below 0.
  assert.equal(stripScroll(0, 10, 100, 400), 0);
});
