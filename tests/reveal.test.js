// The suspense reveal (01-app-wide.md 3.3): the toggle, tap to skip, and what each game shows.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GAMES } from '../src/app/registry.js';
import { startGame, commitHuman } from '../src/app/engine.js';
import { animationsOn, revealPlan, revealHtml, introHtml, runTimeline, skipSignal, sleepWithSkip, TIMING, INTRO_TIMING, TOTAL_MS, reelItems, confirmOn, confirmHtml, caseMarks, choiceLabel } from '../src/app/reveal.js';

test('animations follow the setting and reduce motion', () => {
  assert.equal(animationsOn({ animations: 'full', reduceMotion: 'system' }, false), true);
  assert.equal(animationsOn({}, false), true, 'Full is the default');
  assert.equal(animationsOn({ animations: 'off', reduceMotion: 'system' }, false), false);
  assert.equal(animationsOn({ animations: 'full', reduceMotion: 'system' }, true), false, 'the phone asks for reduced motion');
  assert.equal(animationsOn({ animations: 'full', reduceMotion: 'on' }, false), false, 'the app asks for reduced motion');
  assert.equal(animationsOn({ animations: 'off', reduceMotion: 'on' }, true), false);
});

test('the reveal runs about 1 to 1.5 seconds', () => {
  assert.ok(TOTAL_MS >= 1500 && TOTAL_MS <= 2500, String(TOTAL_MS));
});

test('the timeline runs every stage in order without a skip', async () => {
  const stages = [];
  const waits = [];
  const sleep = async (ms) => {
    waits.push(ms);
  };
  const skipped = await runTimeline((s) => stages.push(s), { sleep, signal: skipSignal() });
  assert.equal(skipped, false);
  assert.deepEqual(stages, ['think', 'flip', 'hold', 'done']);
  assert.deepEqual(waits, [TIMING.think, TIMING.flip, TIMING.hold]);
});

test('a tap skips straight to the end', async () => {
  const sig = skipSignal();
  const stages = [];
  const started = Date.now();
  const run = runTimeline((s) => stages.push(s), { sleep: sleepWithSkip, signal: sig, timing: { think: 5000, flip: 5000, hold: 5000 } });
  setTimeout(() => sig.skip(), 20);
  const skipped = await run;
  assert.equal(skipped, true);
  assert.ok(Date.now() - started < 1000, 'ended early');
  assert.deepEqual(stages, ['think', 'done'], 'no further stages after the skip');
});

test('a skip before the start shows the result at once', async () => {
  const sig = skipSignal();
  sig.skip();
  const stages = [];
  await runTimeline((s) => stages.push(s), { sleep: sleepWithSkip, signal: sig });
  assert.deepEqual(stages, ['done']);
});

/** A plain human move for any decision. */
function humanMove(d) {
  const inp = d.input || {};
  if (inp.options && inp.options.length) return inp.options[inp.options.length > 1 ? 1 : 0].value;
  if (inp.start !== undefined) return inp.start;
  return inp.min ?? 0;
}

for (const game of GAMES) {
  test(`${game.id}: reveal shows the AI's move only after you commit`, () => {
    let rec = startGame(game, { seed: 4242, difficulty: game.noDifficulty ? 'none' : 'hard', mode: 'win' });
    let shown = 0;
    for (let guard = 0; guard < 200 && !game.isOver(rec.state); guard++) {
      const d = game.currentDecision(rec.state);
      // Nothing to reveal while nothing has changed: the AI's next move is never shown early.
      assert.equal(revealPlan(game, rec.state, rec.state), null);
      const before = rec.state;
      rec = commitHuman(game, rec, humanMove(d));
      const plan = revealPlan(game, before, rec.state);
      if (!plan) continue;
      shown++;
      assert.equal(typeof plan.ai, 'string');
      assert.ok(plan.ai.length > 0);
      assert.ok(Array.isArray(plan.options));
      const html = revealHtml(plan);
      assert.ok(html.includes('data-stage="ready"'));
      assert.ok(html.includes('class="rv-item final"'), "the reel lands on the AI move");
      if (plan.gain) assert.equal(plan.gain.length, 2);
    }
    assert.ok(shown > 0, 'at least one reveal in a whole game');
  });
}

test('prisoner\'s dilemma reveal matches the round record', () => {
  const game = GAMES.find((g) => g.id === 'prisoners-dilemma');
  let rec = startGame(game, { seed: 7, difficulty: 'easy', mode: 'win' });
  const before = rec.state;
  rec = commitHuman(game, rec, 'C');
  const r = rec.state.rounds[0];
  const plan = revealPlan(game, before, rec.state);
  assert.equal(plan.you, 'Cooperate');
  assert.equal(plan.ai, r.ai.exec === 'C' ? 'Cooperate' : 'Defect');
  assert.deepEqual(plan.gain, r.pay[0] || r.pay[1] ? [r.pay[0], r.pay[1]] : null);
});

test('labels are escaped and the opening card shows the level only', () => {
  const html = revealHtml({ you: '<b>', ai: 'x&y', aiName: 'AI', options: ['<i>'], then: null, gain: [3, -1] });
  assert.ok(!html.includes('<b>') && html.includes('&lt;b&gt;') && html.includes('x&amp;y'));
  assert.ok(html.includes('rv-g pos') && html.includes('rv-g neg'));
  const intro = introHtml({ title: 'Your opponent', level: 'Hard', help: 'Reads your play.' });
  assert.ok(intro.includes('Hard') && intro.includes('Reads your play.'));
});

test('the reel is long enough to spin and lands on the AI move', () => {
  const { items, land } = reelItems(['Cooperate', 'Defect'], 'Defect');
  assert.ok(land >= 13);
  assert.equal(items[land], 'Defect');
  assert.equal(items.length, land + 3, 'two rows follow the move for the overshoot');
  const none = reelItems([], 'Pass');
  assert.equal(none.items[none.land], 'Pass');
  const html = revealHtml({ you: 'Cooperate', ai: 'Defect', aiName: 'AI', options: ['Cooperate', 'Defect'], then: null, gain: [0, 5] }, { lockedIn: 'Locked in' });
  assert.ok(html.includes('Locked in'));
  assert.ok(/--land:\d+/.test(html));
});

test('confirm step is on by default and can be switched off', () => {
  assert.equal(confirmOn({}), true);
  assert.equal(confirmOn(undefined), true);
  assert.equal(confirmOn({ confirmMoves: 'on' }), true);
  assert.equal(confirmOn({ confirmMoves: 'off' }), false);
});

test('confirm sheet escapes text and signs numbers', () => {
  const html = confirmHtml({ title: 'If you <b>defect', rows: [{ when: 'AI cooperates', you: 5, ai: -1.5 }, { when: 'Later', text: 'x & y' }], note: 'n' });
  assert.ok(html.includes('&lt;b&gt;'));
  assert.ok(html.includes('+5'));
  assert.ok(html.includes('−1.5'));
  assert.ok(html.includes('x &amp; y'));
  assert.ok(html.includes('data-cf="ok"') && html.includes('data-cf="back"'));
  assert.equal(confirmHtml(null), '');
  assert.equal(confirmHtml({ title: 't', rows: [] }), '');
});

test('confirm sheet title names the chosen option in bold', () => {
  assert.equal(choiceLabel({ title: 'If you cooperate' }), 'Cooperate');
  assert.equal(choiceLabel({ title: 'If you bid 20' }), 'Bid 20');
  assert.equal(choiceLabel({ title: "If you don't commit" }), "Don't commit");
  assert.equal(choiceLabel({ title: 'x', choice: 'Spot 4' }), 'Spot 4');
  const html = confirmHtml({ title: 'If you bid 20', rows: [{ when: 'a', you: 80 }, { when: 'b', you: -20 }] });
  assert.ok(html.includes('You have selected <strong class="cf-pick">Bid 20</strong>, before committing…'));
  assert.ok(!html.includes('cf-kicker'));
  const own = confirmHtml({ title: 'If you pass', rows: [{ when: 'a', you: 0 }] }, { lead: 'Picked {x}.' });
  assert.ok(own.includes('Picked <strong class="cf-pick">Pass</strong>.'));
});

test('every game names its chosen option for the sheet title', async () => {
  const { GAMES } = await import('../src/app/registry.js');
  const { startGame } = await import('../src/app/engine.js');
  for (const game of GAMES) {
    const rec = startGame(game, { seed: 3, difficulty: game.noDifficulty ? 'none' : 'normal', mode: 'win' });
    const d = game.currentDecision(rec.state);
    const inp = d.input || {};
    const v = inp.options && inp.options.length ? inp.options[0].value : inp.start ?? inp.min ?? 1;
    const pv = game.preview && game.preview(rec.state, game.validate(rec.state, v).value ?? v);
    if (!pv) continue;
    const x = choiceLabel(pv);
    assert.ok(x && !/^if you/i.test(x) && x[0] === x[0].toUpperCase(), `${game.id}: ${x}`);
  }
});

// Advice words that would turn the preview into a hint about which move is best.
const ADVICE = /\b(best|should|recommend|better|worse|optimal|safest|wise)\b/i;

for (const game of GAMES) {
  test(`${game.id}: preview lists outcomes of the chosen move, never advice`, () => {
    assert.equal(typeof game.preview, 'function');
    let rec = startGame(game, { seed: 99, difficulty: game.noDifficulty ? 'none' : 'easy', mode: 'win' });
    let previews = 0;
    for (let guard = 0; guard < 200 && !game.isOver(rec.state); guard++) {
      const d = game.currentDecision(rec.state);
      const mv = humanMove(d);
      const v = game.validate(rec.state, mv);
      assert.ok(v.ok);
      const pv = game.preview(rec.state, v.value);
      if (pv) {
        previews++;
        assert.equal(typeof pv.title, 'string');
        assert.ok(pv.rows.length >= 1);
        for (const r of pv.rows) {
          assert.equal(typeof r.when, 'string');
          assert.ok(r.text || Number.isFinite(r.you) || Number.isFinite(r.ai), 'each row has an outcome');
          if (r.you != null) assert.ok(Number.isFinite(r.you));
          if (r.ai != null) assert.ok(Number.isFinite(r.ai));
        }
        const all = [pv.title, pv.note || '', ...pv.rows.map((r) => `${r.when} ${r.text || ''} ${r.after || ''}`)].join(' ');
        assert.ok(!ADVICE.test(all), `no advice: ${all}`);
        assert.ok(confirmHtml(pv).includes('cf-row'));
      }
      // Previewing must not change the state.
      const snap = JSON.stringify(rec.state);
      game.preview(rec.state, v.value);
      assert.equal(JSON.stringify(rec.state), snap);
      rec = commitHuman(game, rec, mv);
    }
    assert.ok(previews > 0, 'at least one decision gets a preview');
  });
}

test('commons: no preview for the message step', () => {
  const game = GAMES.find((g) => g.id === 'commons');
  const rec = startGame(game, { seed: 5, difficulty: 'easy', mode: 'win' });
  const d = game.currentDecision(rec.state);
  if (d.kind === 'message' || /message/i.test(d.prompt || '')) {
    assert.equal(game.preview(rec.state, humanMove(d)), null);
  }
});

test('the reel moves onto the AI move from a different row', () => {
  for (const final of ['Cooperate', 'Defect']) {
    const { items, land } = reelItems(['Cooperate', 'Defect'], final);
    assert.notEqual(items[land - 1], final, 'the row before differs');
    assert.notEqual(items[land + 1], final, 'the reel overshoots onto a different choice');
    assert.ok(land >= 13);
  }
  const one = reelItems(['Pass'], 'Pass');
  assert.equal(one.items[one.land], 'Pass', 'a single option can repeat');
});

test('slot reel: neighbours of the landing are the next values in order', () => {
  const opts = ['Pass', 'Bid 5', 'Bid 10', 'Bid 15', 'Bid 20'];
  const { items, land } = reelItems(opts, 'Bid 10');
  assert.deepEqual(items.slice(land - 1, land + 3), ['Bid 5', 'Bid 10', 'Bid 15', 'Bid 20']);
  const odd = reelItems(['Accepts', 'Rejects'], 'Maybe');
  assert.equal(odd.items[odd.land], 'Maybe', 'a move outside the list is still landed on');
  const html = revealHtml({ you: 'Bid 5', ai: 'Bid 10', aiName: 'AI', options: opts, then: null, gain: null });
  const m = html.match(/--land:(\d+)/);
  const rows = [...html.matchAll(/class="rv-item( final)?">([^<]*)</g)];
  assert.equal(rows[Number(m[1])][1], ' final');
  assert.equal(rows[Number(m[1])][2], 'Bid 10');
});

test('bid and offer reels spin through values around the AI move', async () => {
  const { around } = await import('../src/games/reveals.js');
  assert.deepEqual(around(10, 5, 5, 200), [5, 10, 15, 20, 25]);
  assert.deepEqual(around(200, 5, 5, 200), [185, 190, 195, 200]);
});

test('best and worst case mark your own points for the chosen move only', () => {
  const m = caseMarks([{ when: 'a', you: 3, ai: 3 }, { when: 'b', you: 0, ai: 5 }, { when: 'c', text: 'later' }]);
  assert.deepEqual(m.rows, ['best', 'worst', null]);
  assert.equal(m.same, false);
  assert.deepEqual(caseMarks([{ when: 'a', you: 5.5 }, { when: 'b', you: 3 }, { when: 'c', you: 5.5 }]).rows, ['best', 'worst', 'best'], 'ties are all marked');
  const same = caseMarks([{ when: 'a', you: 10 }, { when: 'b', you: 10 }]);
  assert.equal(same.same, true);
  assert.deepEqual(same.rows, [null, null]);
  assert.deepEqual(caseMarks([{ when: 'a', you: 1 }]).rows, [null], 'one outcome has nothing to compare');
  const stock = caseMarks([{ when: 'a', you: 10, later: 100 }, { when: 'b', you: 10, later: 87 }, { when: 'c', you: 10, later: 0 }]);
  assert.deepEqual(stock.rows, ['best', null, 'worst']);
  assert.equal(stock.byLater, true);
  const html = confirmHtml({ title: 'If you defect', rows: [{ when: 'x', you: 5, ai: 0 }, { when: 'y', you: 1, ai: 1 }] });
  assert.ok(html.includes('cf-row cf-best') && html.includes('Best case'));
  assert.ok(html.includes('cf-row cf-worst') && html.includes('Worst case'));
  assert.ok(confirmHtml({ title: 't', rows: [{ when: 'x', you: 10 }, { when: 'y', you: 10 }] }).includes('the same whatever'));
});

for (const game of GAMES) {
  test(`${game.id}: some confirm sheet marks a best and a worst case`, () => {
    let marked = 0;
    for (const seed of [3, 11, 27]) {
      let rec = startGame(game, { seed, difficulty: game.noDifficulty ? 'none' : 'normal', mode: 'win' });
      for (let guard = 0; guard < 200 && !game.isOver(rec.state); guard++) {
        const d = game.currentDecision(rec.state);
        const inp = d.input || {};
        const vals = inp.options && inp.options.length ? inp.options.map((o) => o.value) : [humanMove(d)];
        for (const val of vals) {
          const v = game.validate(rec.state, val);
          if (!v.ok) continue;
          const pv = game.preview(rec.state, v.value);
          if (pv && caseMarks(pv.rows).rows.includes('best') && caseMarks(pv.rows).rows.includes('worst')) marked++;
        }
        rec = commitHuman(game, rec, humanMove(d));
      }
    }
    assert.ok(marked > 0);
  });
}

test('dollar auction: worst case is the bidding running to the limit', () => {
  const game = GAMES.find((g) => g.id === 'dollar-auction');
  let rec = startGame(game, { seed: 3, difficulty: 'easy', mode: 'win', ctx: {} });
  for (let i = 0; i < 20 && game.currentDecision(rec.state).who !== 'human'; i++) rec = commitHuman(game, rec, 'pass');
  const d = game.currentDecision(rec.state);
  const b = d.input.min;
  const pv = game.preview(rec.state, b);
  const marks = caseMarks(pv.rows);
  const worst = pv.rows[marks.rows.indexOf('worst')];
  assert.equal(worst.you, -195);
  assert.match(worst.when, /200 limit/);
  assert.equal(pv.rows[marks.rows.indexOf('best')].you, 100 - b);
  // At the limit the AI can't raise, so there is one outcome and no marks.
  const capped = game.preview(rec.state, 200);
  assert.equal(capped.rows.length, 1);
  assert.equal(capped.rows[0].you, -100);
});

test('prisoner\'s dilemma header says the game has no fixed length', async () => {
  const { GAMES } = await import('../src/app/registry.js');
  const pd = GAMES.find((g) => g.id === 'prisoners-dilemma');
  assert.equal(pd.roundNote({}, 3), 'at least 5 rounds');
  assert.equal(pd.roundNote({}, 5), 'could end any round now');
  assert.equal(pd.roundNote({}, 13), 'could end any round now');
  assert.equal(pd.totalRounds({}), null);
  for (const g of GAMES) if (g.id !== 'prisoners-dilemma') assert.ok(g.totalRounds({ rounds: [], auctions: [] }) > 0, `${g.id} has a fixed length`);
  const { startGame } = await import('../src/app/engine.js');
  const rec = startGame(pd, { seed: 1, difficulty: 'normal', mode: 'win' });
  assert.ok(!/1 in 10/.test(pd.board(rec.state)) && /No fixed number of rounds/.test(pd.board(rec.state)));
  assert.ok(/25% chance/.test(pd.board(rec.state)) && !/10% chance/.test(pd.board(rec.state)));
});

test('the opening card waits for a tap instead of closing by itself', async () => {
  assert.equal(INTRO_TIMING.hold, Infinity);
  const sig = skipSignal();
  let ended = false;
  const wait = sleepWithSkip(Infinity, sig).then(() => { ended = true; });
  await new Promise((r) => setTimeout(r, 30));
  assert.equal(ended, false, 'still waiting with no tap');
  sig.skip();
  await wait;
  assert.equal(ended, true);
});
