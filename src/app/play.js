// Play, Debrief and Lesson check screens.
import { forLife } from '../games/for-life.js';
import S from '../strings/en.js';
import { esc, fmt, tpl } from '../lib/util.js';
import { makeRng, streamSeed, shuffle } from '../lib/rng.js';
import { lessonPool, pickLessonQ } from './lessons.js';
import { byId } from './registry.js';
import { EQUILIBRIA, DEFINITION } from '../games/equilibria.js';
import { commitHuman, benchmarks, toHistory, decision, eqLow } from './engine.js';
import { $, $$, dialog, setScreen, announce, dialogOpen, onDialogChange, icon } from './ui.js';
import { animationsOn, revealPlan, revealHtml, introHtml, runTimeline, skipSignal, sleepWithSkip, TIMING, INTRO_TIMING, confirmOn, confirmHtml } from './reveal.js';
import { go, save, setInProgress, addHistory, confirmQuit, findHistory, abandonInProgress } from './main.js';

const DEFAULT_TIMER = 15;

// Per-screen state that is not saved: the typed value, hint panel state, timer.
const ui = {
  draft: null, // { key, raw }
  hintOpen: false,
  busy: false,
  timer: null,
  unsubDialog: null,
  lastAnnounced: null,
  intro: false,
};

export function stopPlay() {
  stopTimer();
  if (ui.unsubDialog) ui.unsubDialog();
  ui.unsubDialog = null;
}

function rec(app) {
  return app.store.data && app.store.data.inProgress;
}

function decisionKey(r) {
  // A key that changes whenever a new decision starts.
  return `${r.id}:${JSON.stringify(r.state).length}:${(r.state.rounds || []).length}:${JSON.stringify(r.state.phase || '')}:${JSON.stringify(r.state.step || '')}`;
}

// ---- Hints --------------------------------------------------------------------

function hintsHtml(game, r, draft) {
  if (r.mode !== 'coach') return '';
  const lines = game.hints(r.state, draft, r) || [];
  let h = lines
    .map((l) => `<p class="hint"><strong>${esc(S.play.hintLabels[l.label] || l.label)}:</strong> ${esc(l.text)}</p>`)
    .join('');
  if (r.revealed) {
    const p = game.personalities[r.personality];
    h += `<p class="hint revealed">${esc(S.play.opponentIs(p.name, p.rule))}</p>`;
  }
  return h;
}

function updateHints(game, r) {
  const draft = ui.draft ? ui.draft.raw : null;
  const html = hintsHtml(game, r, draft);
  $$('.hint-body').forEach((el) => {
    el.innerHTML = html;
  });
}

// ---- Controls ---------------------------------------------------------------------

function controlsHtml(game, r, d) {
  const inp = d.input;
  let h = `<div class="controls" role="group" aria-labelledby="prompt">`;
  h += `<p id="prompt" class="prompt">${esc(d.prompt)}</p>`;
  if (d.note) h += `<p class="muted small">${esc(d.note)}</p>`;
  if (inp.type === 'buttons') {
    h += `<div class="choice-buttons">${inp.options
      .map((o) => `<button type="button" class="btn big choice" data-commit="${esc(JSON.stringify(o.value))}">${esc(o.label)}${o.sub ? `<span class="sub">${esc(o.sub)}</span>` : ''}</button>`)
      .join('')}</div>`;
  } else if (inp.type === 'select') {
    const sel = ui.draft && ui.draft.key === decisionKey(r) && ui.draft.raw !== null ? ui.draft.raw : inp.preselect !== undefined ? inp.preselect : null;
    if (!ui.draft || ui.draft.key !== decisionKey(r)) ui.draft = { key: decisionKey(r), raw: sel };
    const layout = inp.layout || 'list';
    h += `<div class="select-group layout-${layout}" role="radiogroup" aria-label="${esc(d.prompt)}">`;
    inp.options.forEach((o) => {
      const on = JSON.stringify(o.value) === JSON.stringify(sel);
      h += `<button type="button" class="opt" role="radio" aria-checked="${on}" data-select="${esc(JSON.stringify(o.value))}">${esc(o.label)}${o.sub ? `<span class="sub">${esc(o.sub)}</span>` : ''}</button>`;
    });
    h += `</div><div class="commit-row"><button type="button" class="btn primary big" id="commit"${sel === null ? ' disabled' : ''}>${esc(inp.confirmLabel || S.play.lockIn)}</button></div>`;
  } else if (inp.type === 'number') {
    const key = decisionKey(r);
    if (!ui.draft || ui.draft.key !== key) ui.draft = { key, raw: inp.start !== undefined && inp.start !== null ? String(inp.start) : '' };
    const raw = ui.draft.raw;
    const v = game.validate(r.state, raw);
    h += `<div class="number-row"><label for="num" class="num-label">${esc(inp.label || d.prompt)}</label>
      <div class="stepper"><button type="button" class="btn step" data-step="-1" aria-label="${esc(S.play.minus)}">−</button>
      <input id="num" type="text" inputmode="numeric" autocomplete="off" enterkeyhint="done" value="${esc(raw)}" aria-describedby="num-msg num-extra">
      <button type="button" class="btn step" data-step="1" aria-label="${esc(S.play.plus)}">+</button></div>
      <p id="num-msg" class="field-msg${isBlank(raw) ? ' is-hint' : ''}" aria-live="polite">${v.ok ? '' : esc(v.message || '')}</p>
      <p id="num-extra" class="muted small">${esc(inp.extra ? inp.extra(raw) : '')}</p></div>
      <div class="commit-row"><button type="button" class="btn primary big" id="commit"${v.ok ? '' : ' disabled'}>${esc(inp.confirmLabel || S.play.commit)}</button>
      ${(inp.alt || []).map((a) => `<button type="button" class="btn big" data-commit="${esc(JSON.stringify(a.value))}">${esc(a.label)}</button>`).join('')}</div>`;
  }
  h += '</div>';
  return h;
}

// ---- Timer -------------------------------------------------------------------------

function stopTimer() {
  if (ui.timer && ui.timer.id) clearInterval(ui.timer.id);
  ui.timer = null;
}

function startTimer(app, game, r) {
  stopTimer();
  if (!r.timer) return;
  const total = game.timerSeconds || DEFAULT_TIMER;
  const t = { total, left: total, last: performance.now(), warned: false };
  ui.timer = t;
  const paint = () => {
    const bar = $('#timer-bar');
    const num = $('#timer-num');
    if (bar) bar.style.width = `${Math.max(0, (100 * t.left) / total)}%`;
    if (num) num.textContent = String(Math.ceil(t.left));
  };
  paint();
  t.id = setInterval(() => {
    const now = performance.now();
    const dt = (now - t.last) / 1000;
    t.last = now;
    if (document.visibilityState === 'hidden' || dialogOpen() || ui.busy) return;
    t.left -= dt;
    if (!t.warned && t.left <= 5) {
      t.warned = true;
      announce(S.play.secondsLeft(5));
    }
    paint();
    if (t.left <= 0) {
      stopTimer();
      const cur = rec(app);
      if (cur) doCommit(app, game, game.timeoutMove(cur.state), true);
    }
  }, 100);
}

// ---- Play screen -----------------------------------------------------------------------

export function renderPlay(app) {
  closeConfirm();
  const r = rec(app);
  if (!r) return go('home', {}, { replace: true });
  const game = byId[r.gameId];
  if (!game || game.rulesVersion !== r.rulesVersion) return go('home', {}, { replace: true });
  if (game.isOver(r.state)) return finishGame(app, game, r);
  if (!ui.unsubDialog) ui.unsubDialog = onDialogChange(() => {});
  const d = decision(game, r);
  const roundNo = game.roundNumber ? game.roundNumber(r.state) : (r.state.rounds || []).length + 1;
  const total = game.totalRounds ? game.totalRounds(r.state) : null;
  const sc = game.score(r.state);
  const coach = r.mode === 'coach';
  const boardHtml = game.board(r.state, { record: r });
  const histHtml = game.historyHtml ? game.historyHtml(r.state) : '';
  const hint = coach
    ? `<div class="hint-collapsible narrow-only"><button type="button" class="btn hint-toggle" aria-expanded="${ui.hintOpen}" aria-controls="hint-narrow" data-hint-toggle>${icon('bulb')}<span>${esc(ui.hintOpen ? S.play.hideHint : S.play.showHint)}</span></button><div id="hint-narrow" class="hint-body"${ui.hintOpen ? '' : ' hidden'}></div></div>`
    : '';
  const timer = r.timer
    ? `<div class="timer" aria-hidden="true"><div class="timer-track"><div id="timer-bar" class="timer-bar"></div></div><span id="timer-num" class="timer-num"></span></div>`
    : '';
  const side = coach
    ? `<aside class="side wide-only" aria-label="${esc(S.play.hints)}"><h2 class="h3 side-title">${icon('bulb')}${esc(S.play.hints)}</h2><div class="hint-body"></div>${histHtml ? `<div class="side-history">${histHtml}</div>` : ''}</aside>${histHtml ? `<aside class="side narrow-only" aria-label="${esc(S.play.history)}"><h2 class="h3">${esc(S.play.history)}</h2>${histHtml}</aside>` : ''}`
    : `<aside class="side" aria-label="${esc(S.play.history)}">${histHtml ? `<h2 class="h3">${esc(S.play.history)}</h2>${histHtml}` : ''}</aside>`;
  const html = `<section class="screen play">
    <header class="playbar">
      <div class="pb-left"><h1 class="pb-title">${esc(game.title)}</h1><span class="pb-round">${esc(S.play.round(game.roundWord || 'Round', roundNo, total))}${game.roundNote ? `<span class="pb-note"> · ${esc(game.roundNote(r.state, roundNo))}</span>` : ''}</span></div>
      <div class="pb-scores" aria-label="Scores"><span class="score you"><span class="score-lbl">${esc(S.play.you)}</span><strong>${fmt(sc.you)}</strong></span><span class="score ai"><span class="score-lbl">${esc(S.play.ai)}</span><strong>${fmt(sc.ai)}</strong></span></div>
      <button type="button" class="btn ghost icon-only" id="menu-btn" aria-haspopup="dialog" aria-label="${esc(S.play.menu)}">${icon('more')}</button>
    </header>
    ${timer}
    <div class="panes${coach ? ' coach' : ''}">
      <div class="main-pane"><div class="board">${boardHtml}</div>${hint}${controlsHtml(game, r, d)}</div>
      ${side}
    </div>
    <div id="confirm" class="confirm" role="dialog" aria-modal="true" aria-labelledby="cf-title" hidden></div>
    <div id="reveal" class="reveal" role="dialog" aria-modal="true" aria-label="${esc(S.play.revealing)}" hidden></div>
  </section>`;
  const key = decisionKey(r);
  const firstRender = ui.renderedKey !== key;
  ui.renderedKey = key;
  setScreen(html, { focus: firstRender && !ui.lastWasCommit });
  ui.lastWasCommit = false;
  if (coach) updateHints(game, r);
  bindPlay(app, game, r, d);
  // Announce the latest round result once.
  const res = $('.last-result');
  if (res && ui.lastAnnounced !== key) {
    ui.lastAnnounced = key;
    announce(res.textContent);
  }
  if (ui.intro) {
    ui.intro = false;
    if (motionOn(app)) {
      playIntro(app, r).then(() => firstRender && startTimer(app, game, r));
      return;
    }
  }
  if (firstRender) startTimer(app, game, r);
}

function bindPlay(app, game, r, d) {
  const screen = $('.screen.play');
  $('#menu-btn').addEventListener('click', () => openMenu(app, game));
  screen.addEventListener('click', (e) => {
    if (ui.busy) return;
    const c = e.target.closest('[data-commit]');
    if (c) return requestCommit(app, game, JSON.parse(c.dataset.commit), c);
    const s = e.target.closest('[data-select]');
    if (s) {
      ui.draft = { key: decisionKey(r), raw: JSON.parse(s.dataset.select) };
      $$('[data-select]').forEach((b) => b.setAttribute('aria-checked', String(b === s)));
      const btn = $('#commit');
      if (btn) btn.disabled = false;
      if (r.mode === 'coach') updateHints(game, r);
      return;
    }
    const st = e.target.closest('[data-step]');
    if (st) return step(game, r, d, Number(st.dataset.step));
    const ht = e.target.closest('[data-hint-toggle]');
    if (ht) {
      ui.hintOpen = !ui.hintOpen;
      ht.setAttribute('aria-expanded', String(ui.hintOpen));
      ht.querySelector('span').textContent = ui.hintOpen ? S.play.hideHint : S.play.showHint;
      $('#hint-narrow').hidden = !ui.hintOpen;
      return;
    }
    if (e.target.id === 'commit') {
      const v = currentValue(game, r, d);
      if (v.ok) requestCommit(app, game, v.value, e.target);
    }
  });
  const num = $('#num');
  if (num) {
    num.addEventListener('input', () => {
      ui.draft = { key: decisionKey(r), raw: num.value };
      refreshNumber(game, r, d);
    });
    num.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const v = currentValue(game, r, d);
        if (v.ok && !ui.busy && !confirmShowing()) requestCommit(app, game, v.value, $('#commit'));
      }
    });
  }
}

/** An empty box is not a mistake yet: its range shows as a plain note, not a red warning (owner's ask, 16 Dec). */
export function isBlank(raw) {
  return raw === null || raw === undefined || String(raw).trim() === '';
}

function currentValue(game, r, d) {
  if (d.input.type === 'select') {
    const raw = ui.draft ? ui.draft.raw : null;
    return raw === null ? { ok: false } : game.validate(r.state, raw);
  }
  if (d.input.type === 'number') return game.validate(r.state, ui.draft ? ui.draft.raw : '');
  return { ok: false };
}

function refreshNumber(game, r, d) {
  const raw = ui.draft.raw;
  const v = game.validate(r.state, raw);
  const msg = $('#num-msg');
  if (msg) {
    msg.textContent = v.ok ? '' : v.message || '';
    msg.classList.toggle('is-hint', isBlank(raw));
  }
  const btn = $('#commit');
  if (btn) btn.disabled = !v.ok;
  const extra = $('#num-extra');
  if (extra && d.input.extra) extra.textContent = d.input.extra(raw);
  if (r.mode === 'coach') updateHints(game, r);
}

function step(game, r, d, dir) {
  const inp = d.input;
  const s = inp.step || 1;
  const raw = ui.draft ? ui.draft.raw : '';
  let n = parseInt(String(raw).trim(), 10);
  if (!Number.isFinite(n)) n = inp.start !== undefined ? inp.start - (dir > 0 ? s : -s) : inp.min;
  n += dir * s;
  if (s > 1) n = Math.round(n / s) * s;
  n = Math.max(inp.min, Math.min(inp.max, n));
  ui.draft = { key: decisionKey(r), raw: String(n) };
  const el = $('#num');
  if (el) el.value = String(n);
  refreshNumber(game, r, d);
}

const systemReduce = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const motionOn = (app) => animationsOn(app.store.data && app.store.data.settings, systemReduce());

/** Show the overlay, run the timeline, and let a tap or a key skip straight to the end. */
async function playOverlay(html, timing) {
  const ov = $('#reveal');
  if (!ov) return;
  ov.innerHTML = html;
  ov.hidden = false;
  const box = ov.firstElementChild;
  const sig = skipSignal();
  const onTap = (e) => {
    e.preventDefault();
    e.stopPropagation();
    sig.skip();
  };
  const onKey = (e) => {
    if (['Enter', ' ', 'Escape'].includes(e.key)) {
      e.preventDefault();
      sig.skip();
    }
  };
  ov.addEventListener('pointerdown', onTap, true);
  document.addEventListener('keydown', onKey, true);
  const face = box && box.querySelector('.rv-face');
  // Lay out the "ready" frame first, so the reel's slide actually animates.
  if (box) void box.getBoundingClientRect();
  await runTimeline(
    (stage) => {
      if (!box) return;
      box.dataset.stage = stage;
      // Screen readers hear the AI's move only once the card has turned over.
      if (face && stage !== 'think' && stage !== 'ready') face.removeAttribute('aria-hidden');
    },
    { sleep: sleepWithSkip, signal: sig, timing },
  );
  ov.removeEventListener('pointerdown', onTap, true);
  document.removeEventListener('keydown', onKey, true);
  ov.hidden = true;
  ov.innerHTML = '';
}

/** Ask for the opponent card on the next render of a game that has just started. */
export function queueIntro() {
  ui.intro = true;
}

async function playIntro(app, r) {
  ui.busy = true;
  const none = r.difficulty === 'none' || !S.difficultyHelp[r.difficulty];
  const html = introHtml({
    title: S.play.yourOpponent,
    level: none ? S.play.introNoLevel : S.difficulty[r.difficulty],
    help: none ? S.play.introNoLevelHelp : S.difficultyHelp[r.difficulty],
    skipLabel: S.play.tapToStart,
  });
  await playOverlay(html, INTRO_TIMING);
  ui.busy = false;
}

const confirmShowing = () => {
  const el = $('#confirm');
  return !!(el && !el.hidden);
};

let confirmCleanup = null;
/**
 * Keep what you picked visible above the dimmed background while the sheet is open:
 * a highlighted copy of each picked control sits over the original, under the sheet.
 */
function spotlight(overlay, els) {
  const sheet = overlay.querySelector('.cf');
  for (const src of els) {
    const r = src.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const g = src.cloneNode(true);
    g.removeAttribute('id');
    g.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    if ('value' in src) g.value = src.value;
    g.setAttribute('aria-hidden', 'true');
    g.setAttribute('tabindex', '-1');
    if ('disabled' in g) g.disabled = true;
    g.classList.add('cf-ghost');
    Object.assign(g.style, { position: 'fixed', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, margin: '0' });
    overlay.insertBefore(g, sheet);
  }
}

function closeConfirm() {
  if (confirmCleanup) confirmCleanup();
  confirmCleanup = null;
  const el = $('#confirm');
  if (el) {
    el.hidden = true;
    el.innerHTML = '';
  }
}

/**
 * A player's tap: show what the move could lead to and wait for Confirm (01-app-wide 3.4),
 * or commit at once when the confirm step is off or the game has no preview for this decision.
 * The round timer keeps running while the sheet is open; a timeout closes it.
 */
function requestCommit(app, game, value, trigger = null) {
  if (ui.busy) return;
  const r = rec(app);
  if (!r) return;
  const v = game.validate(r.state, value);
  if (!v.ok) return;
  const settings = app.store.data && app.store.data.settings;
  let pv = null;
  if (confirmOn(settings) && typeof game.preview === 'function') {
    try {
      pv = game.preview(r.state, v.value);
    } catch (e) {
      pv = null;
    }
  }
  const html = pv ? confirmHtml(pv, { lead: S.play.confirmLead, kicker: S.play.confirmKicker, youLabel: S.play.you, aiLabel: S.play.ai, back: S.play.confirmBack, ok: S.play.confirmOk, bestLabel: S.play.bestCase, worstLabel: S.play.worstCase, sameLabel: S.play.sameCase, laterLabel: S.play.laterCase }) : '';
  const el = $('#confirm');
  if (!html || !el) return doCommit(app, game, value, false);
  closeConfirm();
  const opener = document.activeElement;
  el.innerHTML = html;
  el.hidden = false;
  const picked = [trigger, $('[data-select][aria-checked="true"]'), $('#num')].filter((x, i, a) => x && x.isConnected && a.indexOf(x) === i);
  spotlight(el, picked);
  const onResize = () => el.querySelectorAll('.cf-ghost').forEach((g) => g.remove());
  window.addEventListener('resize', onResize);
  const done = (go) => {
    closeConfirm();
    if (go) doCommit(app, game, value, false);
    else if (opener && opener.isConnected) opener.focus();
  };
  const onClick = (e) => {
    const b = e.target.closest('[data-cf]');
    if (b) return done(b.dataset.cf === 'ok');
    if (e.target === el) done(false);
  };
  const onKey = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      done(false);
    }
  };
  el.addEventListener('click', onClick);
  document.addEventListener('keydown', onKey, true);
  confirmCleanup = () => {
    window.removeEventListener('resize', onResize);
    el.removeEventListener('click', onClick);
    document.removeEventListener('keydown', onKey, true);
  };
  const ok = el.querySelector('[data-cf="ok"]');
  if (ok) ok.focus();
}

async function doCommit(app, game, value, timedOut) {
  if (ui.busy) return;
  const r = rec(app);
  if (!r) return;
  const v = game.validate(r.state, value);
  if (!v.ok && !timedOut) return;
  ui.busy = true;
  stopTimer();
  closeConfirm();
  // Disable every control at once, so a double tap can never commit twice.
  $$('.controls button, .controls input').forEach((b) => {
    b.disabled = true;
  });
  const before = r.state;
  const next = commitHuman(game, r, timedOut ? value : v.value, { timedOut });
  ui.draft = null;
  setInProgress(next);
  if (timedOut) announce(S.play.timeout);
  // Suspense reveal: the result is already decided and saved; this only paces the display.
  const plan = motionOn(app) ? revealPlan(game, before, next.state) : null;
  if (plan) {
    await playOverlay(revealHtml(plan, { youLabel: S.play.you, skipLabel: S.play.tapToSkip, deciding: S.play.deciding, lockedIn: S.play.lockedIn }), TIMING);
  }
  ui.busy = false;
  ui.lastWasCommit = true;
  // Taps during the reveal are swallowed by the overlay; the new screen starts clean.
  renderPlay(app);
}

async function openMenu(app, game) {
  const r = rec(app);
  const buttons = [{ label: S.play.rules, value: 'rules' }];
  if (r.mode === 'coach' && !r.revealed) buttons.push({ label: S.play.reveal, value: 'reveal' });
  buttons.push({ label: S.play.quit, value: 'quit', style: 'danger' });
  buttons.push({ label: S.play.close, value: 'close', style: 'primary' });
  const v = await dialog({ title: S.play.menu, body: '', html: true, buttons });
  if (v === 'rules') {
    await dialog({ title: game.title, body: game.rulesSummary, buttons: [{ label: S.play.close, value: 'ok', style: 'primary' }] });
  } else if (v === 'reveal') {
    const ok = await dialog({
      body: S.play.revealConfirm,
      buttons: [
        { label: S.play.cancel, value: 'no' },
        { label: S.play.revealYes, value: 'yes', style: 'primary' },
      ],
    });
    if (ok === 'yes') {
      const cur = rec(app);
      cur.revealed = true;
      cur.revealedRound = game.roundNumber ? game.roundNumber(cur.state) : (cur.state.rounds || []).length + 1;
      save();
      updateHints(game, cur);
    }
  } else if (v === 'quit') {
    confirmQuit();
  }
}

// ---- Finishing ---------------------------------------------------------------------------

function finishGame(app, game, r) {
  stopTimer();
  setScreen(`<section class="screen narrow"><h1>${esc(game.title)}</h1><p>${esc(S.play.finishing)}</p></section>`, { focus: false });
  // Let the message paint, then compute benchmarks.
  setTimeout(() => {
    const bm = benchmarks(game, r);
    const entry = toHistory(game, r, { status: 'completed', benchmarks: bm });
    app.store.data.inProgress = null;
    addHistory(entry);
    go('debrief', { historyId: entry.id }, { replace: true });
  }, 20);
}

// ---- Debrief -------------------------------------------------------------------------------

export function debriefHtml(app, e, { forDetail = false } = {}) {
  const game = byId[e.gameId];
  const p = game.personalities[e.personality];
  const D = S.debrief;
  const outcomeKey = e.outcome === 'na' ? 'na' : e.outcome;
  const db = game.debrief(e.state, { personality: p, benchmarks: e.benchmarks, entry: e });
  const tp = game.turningPoint(e.state);
  const bm = e.benchmarks || {};
  const hasRating = typeof e.rating === 'number';
  const seatName = bm.bestSeat ? (game.seatNames && game.seatNames[bm.bestSeat]) || bm.bestSeat.replace(/-/g, ' ') : null;
  const headline = hasRating
    ? `<p class="outcome grade-${esc(e.grade)}">${esc(D.ratingLine(e.rating, D.grade[e.grade]))}</p><div class="meter" aria-hidden="true"><span style="width:${e.rating}%"></span></div>`
    : `<p class="outcome outcome-${esc(outcomeKey)}">${esc(D.outcome[outcomeKey])}${outcomeKey === 'na' && db.naNote ? `. ${esc(db.naNote)}` : ''}</p>`;
  const youPts = hasRating ? e.ratingPoints : e.score.you;
  const vsAi = outcomeKey === 'na'
    ? `<p class="vs-line">${esc(db.aiLabel || D.ai)}: <strong>${fmt(e.score.ai)}</strong></p>`
    : `<p class="vs-line">${esc(D.vsAi(D.outcome[outcomeKey], fmt(e.score.you), fmt(e.score.ai)))}</p>`;
  let h = `<section class="db-part" aria-labelledby="db1"><h2 id="db1">${esc(D.yourResult)}</h2>
    ${headline}
    <div class="trio">
      <div class="num-card you"><span class="num-label">${esc(db.youLabel || D.you)}</span><span class="num">${fmt(youPts)}</span></div>
      ${hasRating ? `<div class="num-card"><span class="num-label">${esc(D.best)}</span><span class="num">${fmt(bm.best)}</span></div>` : `<div class="num-card"><span class="num-label">${esc(D.textbook)}</span><span class="num">${fmt(bm.textbook)}</span></div>`}
      <div class="num-card"><span class="num-label">${esc(D.typical)}</span><span class="num">${fmt(hasRating && bm.seats ? bm.seats.typical : bm.typical)}</span></div>
    </div>
    ${vsAi}
    ${hasRating ? `<p class="muted small">${esc(D.ratingNote)}${game.ratingScore ? ' ' + esc(D.expectedNote) : ''}${seatName ? ' ' + esc(D.bestSeat(seatName)) : ''}</p>` : ''}
    <p class="muted small">${esc(D.typicalNote)}</p>
    ${db.details}</section>
  <section class="db-part" aria-labelledby="db2"><h2 id="db2">${esc(D.opponent)}</h2>
    <p><strong>${esc(p.name)}</strong>${esc(S.opponentWithLabel(p, e.difficulty))}: ${esc(p.rule)} ${esc(db.opponentPlay || '')}</p>
    ${e.revealed ? `<p class="muted">${esc(D.revealedNote(e.revealedRound || 1))}</p>` : ''}</section>
  ${eqHtml(e, game, bm, hasRating, youPts)}
  <section class="db-part" aria-labelledby="db3"><h2 id="db3">${esc(D.turning)}</h2>
    ${tp.round ? `<p class="tp-round">${esc(game.roundWord || D.round)} ${esc(tp.round)}</p>` : ''}<p>${esc(tp.text)}</p></section>
  <section class="db-part" aria-labelledby="db4"><h2 id="db4">${esc(D.lesson)}</h2>
    <p>${esc(game.lesson)}</p><p><strong>${esc(D.example)}:</strong> ${esc(game.example)}</p></section>`;
  const fl = forLife(e.gameId, e.state);
  if (fl) {
    h += `<section class="db-part db-life" aria-labelledby="db5"><h2 id="db5">${esc(D.forLife)}</h2>
    <p>${esc(fl.principle)}</p><p><strong>${esc(D.everyday)}:</strong> ${esc(fl.example)}</p>${fl.tie ? `<p><strong>${esc(D.inThisGame)}:</strong> ${esc(fl.tie)}</p>` : ''}</section>`;
  }
  return h;
}

/** The Nash equilibrium section of the debrief (01-app-wide.md, 9.5). Debrief only. */
export function eqHtml(e, game, bm, hasRating, youPts) {
  const fn = EQUILIBRIA[e.gameId];
  if (!fn) return '';
  const D = S.debrief;
  const q = fn(e.state);
  const t = bm ? (hasRating && bm.seats ? bm.seats.textbook : bm.textbook) : null;
  const why = eqLow(t, bm, hasRating, e.personality) ? q.low || D.eqLowWhy : '';
  const cmp = typeof t === 'number' && typeof youPts === 'number' ? `<p>${esc(D.eqCompare(q.bench, fmt(t), fmt(youPts), youPts - t, why))}</p>` : '';
  return `<section class="db-part db-eq" aria-labelledby="db-eq"><h2 id="db-eq">${esc(D.equilibrium)}</h2>
    <p class="muted small">${esc(DEFINITION)}</p><p>${esc(q.what)}</p><p>${esc(q.yours)}</p>${cmp}</section>`;
}

export function renderDebrief(app, id) {
  const e = findHistory(id);
  if (!e) return go('home', {}, { replace: true });
  const game = byId[e.gameId];
  setScreen(`<section class="screen debrief"><header class="page-head"><p class="eyebrow">${esc(S.debrief.title)}</p><h1>${esc(game.title)}</h1></header><div class="db-grid">
    ${debriefHtml(app, e)}</div>
    <div class="actions end"><button type="button" class="btn primary big" id="to-lesson">${esc(S.debrief.continue)}</button></div></section>`);
  $('#to-lesson').addEventListener('click', () => go('lesson', { historyId: id }));
}

// ---- Lesson check ---------------------------------------------------------------------------

export function lessonOrder(game, seed, qid = 'q1') {
  const n = Number(qid.slice(1)) || 1;
  // q1 keeps the order it always had; later questions get their own order from the same seed.
  const rng = makeRng(n === 1 ? streamSeed(seed, 'lesson') : (streamSeed(seed, 'lesson') + Math.imul(n, 0x9e3779b1)) >>> 0);
  return shuffle(rng, ['A', 'B', 'C', 'D']);
}

export function renderLesson(app, id) {
  const e = findHistory(id);
  if (!e) return go('home', {}, { replace: true });
  const game = byId[e.gameId];
  const pool = lessonPool(game);
  if (!e.lessonQ) {
    const past = app.store.data.history.filter((x) => x.gameId === game.id && x.id !== e.id).reverse();
    e.lessonQ = e.lessonCheck ? e.lessonCheck.q || 'q1' : pickLessonQ(pool, past, e.seed);
    save();
  }
  const lc = pool.find((q) => q.id === e.lessonQ) || pool[0];
  const order = lessonOrder(game, e.seed, lc.id);
  const letters = ['A', 'B', 'C', 'D'];
  const shownLetter = (orig) => letters[order.indexOf(orig)];
  let h = `<section class="screen lesson narrow"><h1>${esc(S.lesson.title)}</h1><p class="question">${esc(lc.question)}</p>`;
  if (!e.lessonCheck) {
    h += `<div class="lesson-options">${order
      .map((k, i) => `<button type="button" class="btn opt-answer" data-answer="${k}"><span class="letter">${letters[i]}</span> ${esc(lc.options[k])}</button>`)
      .join('')}</div>`;
  } else {
    h += '<ol class="lesson-review" type="A">';
    order.forEach((k) => {
      const cls = k === lc.correct ? 'correct' : k === e.lessonCheck.answered ? 'chosen' : '';
      const tag = k === lc.correct ? ' <span class="badge status-passed">Right answer</span>' : k === e.lessonCheck.answered ? ' <span class="badge abandoned">Your answer</span>' : '';
      h += `<li class="${cls}">${esc(lc.options[k])}${tag}</li>`;
    });
    h += '</ol>';
    h += `<p class="verdict" role="status"><strong>${esc(e.lessonCheck.correct ? S.lesson.right : S.lesson.wrong(shownLetter(lc.correct)))}</strong> ${esc(lc.explanation)}</p>
      <div class="actions"><button type="button" class="btn primary" id="again">${esc(S.lesson.playAgain)}</button><button type="button" class="btn" id="home">${esc(S.lesson.home)}</button></div>`;
  }
  h += '</section>';
  setScreen(h, { focus: !e.lessonCheck });
  if (!e.lessonCheck) {
    $$('[data-answer]').forEach((b) =>
      b.addEventListener('click', () => {
        if (e.lessonCheck) return;
        const k = b.dataset.answer;
        // Stored as the option's letter in the data file, so it survives reshuffles.
        e.lessonCheck = { answered: k, correct: k === lc.correct, q: lc.id };
        save();
        renderLesson(app, id);
        const v = $('.verdict');
        if (v) {
          v.setAttribute('tabindex', '-1');
          v.focus();
        }
      }),
    );
  } else {
    $('#again').addEventListener('click', async () => {
      const { beginGame } = await import('./main.js');
      const last = app.store.data.settings.lastSetup[game.id] || {};
      beginGame(game, { difficulty: e.difficulty === 'none' ? 'none' : e.difficulty, mode: e.mode, options: e.options || last.options || {} });
    });
    $('#home').addEventListener('click', () => go('home', {}, { replace: true }));
  }
}

window.__gttPlay = { debriefHtml };
