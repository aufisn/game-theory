import test from 'node:test';
import assert from 'node:assert/strict';
import pd from '../src/games/prisoners-dilemma/index.js';
import ch from '../src/games/chicken/index.js';
import sh from '../src/games/stag-hunt/index.js';
import { start, playOut } from './helpers.js';

// Owner's ask 18 Dec: every game lists its rounds top to bottom, one row per round, with no sideways strip.
const cases = [
  ['prisoners-dilemma', pd, () => 'C', 'Cooperate'],
  ['chicken', ch, (r, d) => (d.kind === 'commit' ? (r.state.rounds.length % 2 ? 'commit' : 'no') : 'swerve'), 'committed'],
  ['stag-hunt', sh, () => 'S', 'Stag'],
];

for (const [name, game, move, word] of cases) {
  test(`${name}: round history is a top-to-bottom table in play and in the debrief`, () => {
    const rec = playOut(game, start(game, { personality: 'typical', seed: 7 }), move);
    const n = rec.state.rounds.length;
    for (const html of [game.historyHtml(rec.state), game.debrief(rec.state, { personality: 'typical' }).details]) {
      assert.match(html, /<table class="data">/);
      assert.doesNotMatch(html, /class="strip/);
      assert.match(html, /<th scope="col">Round<\/th>/);
      assert.ok(html.includes(word));
    }
    const rows = game.historyHtml(rec.state).match(/<tr>/g).length - 1;
    assert.equal(rows, n);
  });
}

test('prisoners-dilemma board no longer carries the round history', () => {
  const rec = playOut(pd, start(pd, { personality: 'typical', seed: 7 }), () => 'C');
  assert.doesNotMatch(pd.board(rec.state), /<table class="data">/);
});
