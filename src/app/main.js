// App shell: boot, navigation, screens other than Play, service worker,
// install and the two-window guard.
import S from '../strings/en.js';
import { esc, fmt } from '../lib/util.js';
import { freshSeed, makeRng, streamSeed, shuffle } from '../lib/rng.js';
import { createStore, askPersist, statusFor, statsFor, tileStats, parseBackup, mergeHistory, prune } from './storage.js';
import { artSvg, HUE } from '../games/art.js';
import { gameList, byId, GAME_ORDER } from './registry.js';
import { APP_VERSION, startGame, toHistory, roundsPlayed } from './engine.js';
import { $, $$, icon, dialog, setScreen, download, applyAppearance, closeAllDialogs, announce, reduceMotion } from './ui.js';
import { attachDeck, startIndex } from './deck.js';
import { renderPlay, stopPlay, renderDebrief, renderLesson, queueIntro } from './play.js';

window.__gttBooted = true;
{ const bf = document.getElementById('boot-fail'); if (bf) bf.hidden = true; }

const store = createStore(GAME_ORDER);
export const app = {
  store,
  route: { screen: 'home', params: {} },
  control: true,
  install: { event: null },
  update: { worker: null },
  firstLaunch: !store.data,
};

// ---- Navigation -------------------------------------------------------------
// Each screen change pushes a browser history entry, so the Android back
// button moves one screen back. On Play, back opens the Quit dialog instead.

let current = null;

export function go(screen, params = {}, { replace = false } = {}) {
  const st = { screen, params, gtt: true };
  if (replace) history.replaceState(st, '');
  else history.pushState(st, '');
  show(screen, params);
}

function show(screen, params) {
  if (current === 'play' && screen !== 'play') stopPlay();
  current = screen;
  app.route = { screen, params };
  render();
}

export function render() {
  if (!app.control) return renderNotice();
  const { screen, params } = app.route;
  applyAppearance(store.data && store.data.settings);
  switch (screen) {
    case 'welcome':
      return renderWelcome();
    case 'setup':
      return renderSetup(params.gameId);
    case 'play':
      return renderPlay(app);
    case 'debrief':
      return renderDebrief(app, params.historyId);
    case 'lesson':
      return renderLesson(app, params.historyId);
    case 'progress':
      return renderProgress();
    case 'detail':
      return renderDetail(params.historyId);
    case 'settings':
      return renderSettings();
    default:
      return renderHome();
  }
}

window.addEventListener('popstate', (e) => {
  if (app.route.screen === 'play' && store.data && store.data.inProgress) {
    // Stay on Play and ask instead.
    history.pushState({ screen: 'play', params: {}, gtt: true }, '');
    confirmQuit();
    return;
  }
  const st = e.state && e.state.gtt ? e.state : { screen: app.firstLaunch ? 'welcome' : 'home', params: {} };
  if (st.screen === 'play' && !(store.data && store.data.inProgress)) return go('home', {}, { replace: true });
  if (st.screen === 'lesson' || st.screen === 'debrief') {
    if (!findHistory(st.params.historyId)) return go('home', {}, { replace: true });
  }
  show(st.screen, st.params || {});
});

export function findHistory(id) {
  return store.data && store.data.history.find((e) => e.id === id);
}

// ---- Saving -----------------------------------------------------------------

export function save() {
  if (!app.control) return;
  store.save();
}

/** Save the in-progress record (or null) and write it. */
export function setInProgress(rec) {
  if (!store.data) return;
  store.data.inProgress = rec;
  save();
}

export function addHistory(entry) {
  store.data.history = prune([...store.data.history, entry]);
  save();
}

export async function confirmQuit() {
  const v = await dialog({
    body: S.play.quitConfirm,
    buttons: [
      { label: S.play.keepPlaying, value: 'keep', style: 'primary' },
      { label: S.play.quit, value: 'quit' },
    ],
  });
  if (v === 'quit') abandonInProgress('quit', true);
}

export function abandonInProgress(reason, navigate) {
  const rec = store.data && store.data.inProgress;
  if (!rec) return;
  const game = byId[rec.gameId];
  const entry = game
    ? toHistory(game, rec, { status: 'abandoned', abandonReason: reason })
    : {
        id: rec.id,
        gameId: rec.gameId,
        rulesVersion: rec.rulesVersion,
        appVersion: APP_VERSION,
        startedAt: rec.startedAt,
        endedAt: new Date().toISOString(),
        status: 'abandoned',
        abandonReason: reason,
        mode: rec.mode,
        difficulty: rec.difficulty,
        options: rec.options,
        seed: rec.seed,
        personality: rec.personality,
        hidden: rec.hidden,
        rounds: (rec.state && rec.state.rounds) || [],
        score: null,
        benchmarks: null,
        revealed: !!rec.revealed,
        resumed: !!rec.resumed,
        lessonCheck: null,
      };
  store.data.inProgress = null;
  addHistory(entry);
  if (navigate) go('home', {}, { replace: true });
}

// ---- Welcome ------------------------------------------------------------------

function standalone() {
  return window.matchMedia && (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true);
}

function installBlock(where) {
  if (standalone()) return where === 'settings' ? `<p class="muted">${esc(S.settings.installed)}</p>` : '';
  if (app.install.event) return `<button type="button" class="btn" data-action="install">${icon('install')}<span>${esc(S.settings.install)}</span></button>`;
  return where === 'settings' ? `<p class="muted">${esc(S.settings.installInstructions)}</p>` : '';
}

function renderWelcome() {
  setScreen(`<section class="screen welcome narrow">
    <div class="hero"><svg class="logo" aria-hidden="true"><use href="#i-mark"/></svg>
    <h1>${esc(S.welcome.title)}</h1>
    <p class="lead">${esc(S.welcome.intro)}</p></div>
    <ul class="features">
      <li>${icon('target')}<p>${esc(S.welcome.modes)}</p></li>
      <li>${icon('lock')}<p>${esc(S.welcome.privacy)}</p></li>
      <li>${icon('device')}<p>${esc(S.welcome.dataNote)}</p></li>
    </ul>
    <div class="actions stack">${installBlock('welcome')}<button type="button" class="btn primary big" data-action="start-app">${esc(S.welcome.start)}</button></div>
  </section>`);
}

// ---- Home -------------------------------------------------------------------

function noticeHtml() {
  let h = '';
  for (const n of store.notices) {
    if (n === 'noStorage') h += `<div class="banner warn" role="status">${esc(S.home.noStorage)}</div>`;
    if (n === 'full') h += `<div class="banner warn" role="status">${esc(S.home.storageFull)} <button type="button" class="btn small" data-action="export">${esc(S.home.exportNow)}</button></div>`;
    if (n === 'corrupt') h += `<div class="banner warn" role="status">${esc(S.home.corrupt)} <button type="button" class="btn small" data-action="dismiss" data-notice="corrupt">${esc(S.home.ok)}</button></div>`;
    if (n === 'newer') h += `<div class="banner warn" role="status">${esc(S.home.newer)} <button type="button" class="btn small" data-action="reload">${esc(S.home.reload)}</button></div>`;
  }
  return h;
}

function resumeCard() {
  const rec = store.data && store.data.inProgress;
  if (!rec) return '';
  const game = byId[rec.gameId];
  const t = game ? game.title : rec.gameId;
  if (!game || game.rulesVersion !== rec.rulesVersion) {
    return `<section class="card resume" aria-labelledby="resume-h"><h2 id="resume-h">${esc(S.home.resumeTitle)}: ${esc(t)}</h2><p>${esc(S.home.oldVersion)}</p><div class="actions"><button type="button" class="btn" data-action="discard">${esc(S.home.discard)}</button></div></section>`;
  }
  const round = game.roundNumber ? game.roundNumber(rec.state) : roundsPlayed(rec) + 1;
  return `<section class="card resume" aria-labelledby="resume-h"><h2 id="resume-h">${esc(S.home.resumeTitle)}</h2>
    <p>${esc(S.home.resumeBody(t, round, S.mode[rec.mode], S.difficulty[rec.difficulty]))}</p>
    <div class="actions"><button type="button" class="btn primary" data-action="resume">${esc(S.home.resume)}</button><button type="button" class="btn" data-action="abandon">${esc(S.home.abandon)}</button></div></section>`;
}

function tileHtml(g, hist) {
  const st = statusFor(hist, g.id);
  const ts = tileStats(hist, g.id);
  const levels = (g.noDifficulty ? ['none'] : ['easy', 'normal', 'hard'])
    .map((lv) => {
      const r = ts.levels[lv] || {};
      const win = typeof r.win === 'number';
      const val = win ? `${r.win}%` : typeof r.coach === 'number' ? `${r.coach}%` : '–';
      const note = !win && typeof r.coach === 'number' ? `<span class="lv-note">${esc(S.home.coachedOnly)}</span>` : '';
      return `<span class="lv${win ? '' : ' empty'}"><span class="lv-name">${esc(S.home.level[lv])}</span><span class="lv-val">${esc(val)}</span>${note}</span>`;
    })
    .join('');
  const meta = ts.finished ? `<span class="tile-played">${esc(S.home.finished(ts.finished, shortDate(ts.last)))}</span>` : '';
  return `<button type="button" class="tile deck-tile" style="--hue: ${HUE[g.id] ?? 215}" data-action="choose" data-game="${g.id}">${artSvg(g.id)}
    <span class="tile-head"><span class="tile-title">${esc(g.title)}</span></span>
    <span class="tile-lesson">${esc(g.tile)}</span>
    <span class="tile-foot"><span class="tile-cap">${esc(S.home.bestRating)}</span><span class="tile-levels${g.noDifficulty ? ' one' : ''}">${levels}</span>
    <span class="tile-meta"><span class="badge status-${st}">${esc(S.status[st])}</span>${meta}</span></span></button>`;
}

function renderHome() {
  const hist = store.data ? store.data.history : [];
  const games = gameList();
  const ids = games.map((g) => g.id);
  const n = games.length;
  const at = startIndex(ids, store.data && store.data.settings.homeCard);
  const D = S.home.deck;
  const dots = games.map((g, k) => `<button type="button" class="deck-dot" tabindex="-1" data-deck-go="${k}" aria-label="${esc(g.title)}" aria-current="${k === at}" style="--hue: ${HUE[g.id] ?? 215}"></button>`).join('');
  const names = games.map((g, k) => `<button type="button" class="deck-name" data-deck-go="${k}" aria-current="${k === at}">${esc(g.title)}</button>`).join('');
  const update = app.update.worker ? `<div class="banner info" role="status">${esc(S.home.update)} <button type="button" class="btn small primary" data-action="update">${esc(S.home.updateNow)}</button></div>` : '';
  setScreen(`<section class="screen home">
    <header class="topbar"><svg class="logo sm" aria-hidden="true"><use href="#i-mark"/></svg><h1>${esc(S.appName)}</h1>
      <nav class="topnav"><button type="button" class="btn ghost" data-action="nav" data-to="progress" aria-label="${esc(S.home.progress)}">${icon('chart')}<span class="lbl">${esc(S.home.progress)}</span></button><button type="button" class="btn ghost" data-action="nav" data-to="settings" aria-label="${esc(S.home.settings)}">${icon('gear')}<span class="lbl">${esc(S.home.settings)}</span></button></nav></header>
    ${update}${noticeHtml()}${resumeCard()}
    <section class="deck" aria-roledescription="carousel" aria-label="${esc(S.home.chooseGame)}">
      <h2 class="sr-only">${esc(S.home.chooseGame)}</h2>
      <div class="deck-stage"><div class="deck-under" aria-hidden="true"></div><div class="deck-card">${tileHtml(games[at], hist)}</div></div>
      <div class="deck-nav">
        <button type="button" class="btn ghost deck-step" data-deck-step="-1" aria-label="${esc(D.prev)}">${icon('back')}</button>
        <span class="deck-count" aria-live="polite">${esc(D.count(at + 1, n))}</span>
        <button type="button" class="btn ghost deck-step next" data-deck-step="1" aria-label="${esc(D.next)}">${icon('back')}</button>
      </div>
      <div class="deck-dots" aria-hidden="true">${dots}</div>
      <div class="deck-names" role="group" aria-label="${esc(D.jump)}">${names}</div>
    </section>
  </section>`);
  const root = $('.deck');
  if (!root) return;
  attachDeck(root, {
    count: n,
    index: at,
    cardHtml: (k) => tileHtml(games[k], store.data ? store.data.history : []),
    label: (k) => D.count(k + 1, n),
    reduce: () => reduceMotion(store.data && store.data.settings),
    onChange: (k) => {
      if (!store.data) return;
      store.data.settings.homeCard = ids[k];
      save();
    },
  });
}

// ---- Setup ------------------------------------------------------------------

function radioGroup(name, legend, items, selected) {
  return `<fieldset class="choice-group"><legend>${esc(legend)}</legend>${items
    .map(
      (it) => `<label class="radio"><input type="radio" name="${name}" value="${esc(it.value)}"${it.value === selected ? ' checked' : ''}>
      <span class="radio-label">${esc(it.label)}</span>${it.help ? `<span class="radio-help">${esc(it.help)}</span>` : ''}</label>`,
    )
    .join('')}</fieldset>`;
}

function renderSetup(gameId) {
  const g = byId[gameId];
  if (!g) return go('home', {}, { replace: true });
  const last = (store.data && store.data.settings.lastSetup[g.id]) || {};
  const diff = last.difficulty || 'easy';
  const mode = last.mode || 'coach';
  let h = `<section class="screen setup narrow"><header class="topbar"><button type="button" class="btn back" data-action="back" aria-label="${esc(S.setup.back)}">${icon('back')}</button><h1>${esc(g.title)}</h1><button type="submit" form="setup-form" class="btn primary setup-start">${icon('play')}<span>${esc(S.setup.start)}</span></button></header>
    <div class="setup-grid"><div class="setup-rules"><h2 class="section-title">${esc(S.setup.rules)}</h2><p class="rules">${esc(g.rulesSummary)}</p></div><form id="setup-form" class="setup-form">`;
  if (!g.noDifficulty) {
    h += radioGroup(
      'difficulty',
      S.setup.difficulty,
      ['easy', 'normal', 'hard'].map((v) => ({ value: v, label: S.difficulty[v], help: S.difficultyHelp[v] })),
      diff,
    );
  }
  h += radioGroup('mode', S.setup.mode, ['win', 'coach'].map((v) => ({ value: v, label: S.mode[v], help: S.modeHelp[v] })), mode);
  for (const opt of g.options || []) {
    const sel = (last.options && last.options[opt.id]) || opt.default;
    h += radioGroup(`opt-${opt.id}`, opt.label, opt.values.map((v) => ({ value: v.value, label: v.label })), sel);
    if (opt.help) h += `<p class="muted small">${esc(opt.help)}</p>`;
  }
  h += `</form></div></section>`;
  setScreen(h);
  $('#setup-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const options = {};
    for (const opt of g.options || []) options[opt.id] = f.get(`opt-${opt.id}`) || opt.default;
    beginGame(g, { difficulty: g.noDifficulty ? 'none' : f.get('difficulty') || 'easy', mode: f.get('mode') || 'coach', options });
  });
}

export async function beginGame(g, { difficulty, mode, options }) {
  if (!store.data) store.init();
  const existing = store.data.inProgress;
  if (existing) {
    const eg = byId[existing.gameId];
    const v = await dialog({
      body: S.setup.unfinished(eg ? eg.title : existing.gameId),
      buttons: [
        { label: S.setup.resumeIt, value: 'resume', style: 'primary' },
        { label: S.setup.abandonStart, value: 'abandon' },
      ],
    });
    if (v === 'resume') return resume();
    if (v !== 'abandon') return;
    abandonInProgress('quit', false);
  }
  store.data.settings.lastSetup[g.id] = { difficulty, mode, options };
  const lpKey = `${g.id}:${difficulty}`;
  const recentHidden = store.data.history
    .filter((e) => e.gameId === g.id)
    .slice(-2)
    .map((e) => e.hidden);
  const rec = startGame(g, {
    seed: freshSeed(),
    options,
    difficulty,
    mode,
    ctx: { lastPersonality: store.data.lastPersonality[lpKey], recentHidden },
  });
  rec.timer = !!store.data.settings.turnTimer;
  store.data.lastPersonality[lpKey] = rec.personality;
  setInProgress(rec);
  queueIntro();
  go('play', {}, { replace: app.route.screen === 'setup' });
}

function resume() {
  const rec = store.data.inProgress;
  if (!rec) return;
  rec.resumed = true;
  save();
  go('play');
}

// ---- Progress and game detail ------------------------------------------------

function shortDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  } catch {
    return '';
  }
}

function localTime(iso) {
  try {
    return new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return iso;
  }
}

function optionText(g, options) {
  if (!g || !g.options || !g.options.length) return '';
  return g.options
    .map((o) => {
      const v = o.values.find((x) => x.value === (options || {})[o.id]);
      return `${o.label} ${v ? v.label.toLowerCase() : ''}`;
    })
    .join(', ');
}

function renderProgress() {
  const hist = store.data ? store.data.history : [];
  let h = `<section class="screen progress"><header class="topbar"><button type="button" class="btn back" data-action="back" aria-label="${esc(S.progress.back)}">${icon('back')}</button><h1>${esc(S.progress.title)}</h1></header><ul class="progress-grid">`;
  for (const g of gameList()) {
    const st = statusFor(hist, g.id);
    const stats = statsFor(hist, g.id);
    h += `<li class="card"><h2 class="h3">${esc(g.title)} <span class="badge status-${st}">${esc(S.status[st])}</span></h2>`;
    if (!stats.length) h += `<p class="muted">${esc(S.status.notPlayed)}</p>`;
    for (const s of stats) {
      h += `<p class="stat-head">${esc(S.progress.statsFor(S.mode[s.mode], optionText(g, s.options)))}</p><dl class="stats">
        <div><dt>${esc(S.progress.played)}</dt><dd>${s.played}</dd></div>
        <div><dt>${esc(S.progress.completed)}</dt><dd>${s.completed}</dd></div>
        <div><dt>${esc(S.progress.bestRating)}</dt><dd>${s.bestRating === null ? '–' : s.bestRating + '%'}</dd></div>
        <div><dt>${esc(S.progress.avgRating)}</dt><dd>${s.avgRating === null ? '–' : Math.round(s.avgRating) + '%'}</dd></div>
        <div><dt>${esc(S.progress.best)}</dt><dd>${fmt(s.best)}</dd></div>
        <div><dt>${esc(S.progress.average)}</dt><dd>${fmt(s.average)}</dd></div>
        <div><dt>${esc(S.progress.vsTextbook)}</dt><dd>${s.vsTextbook === null ? '–' : (s.vsTextbook > 0 ? '+' : '') + fmt(s.vsTextbook)}</dd></div></dl>`;
    }
    h += '</li>';
  }
  h += `</ul><h2 class="section-title">${esc(S.progress.history)}</h2>`;
  if (!hist.length) h += `<p class="muted">${esc(S.progress.none)}</p>`;
  else {
    h += '<ul class="history-list">';
    for (const e of hist.slice().reverse()) {
      const g = byId[e.gameId];
      const tag = e.status === 'abandoned' ? `<span class="badge abandoned">${esc(S.progress.abandoned)}</span>` : '';
      const coach = e.mode === 'coach' ? `<span class="badge">${esc(S.progress.coached)}</span>` : '';
      const score = e.score ? (typeof e.rating === "number" ? `${e.rating}%` : `${fmt(e.score.you)} – ${fmt(e.score.ai)}`) : "";
      h += `<li><button type="button" class="history-item" data-action="detail" data-id="${esc(e.id)}"><span class="hi-title">${esc(g ? g.title : e.gameId)}</span> ${tag}${coach}<span class="hi-meta">${esc(localTime(e.endedAt || e.startedAt))}</span><span class="hi-score">${esc(score)}</span></button></li>`;
    }
    h += '</ul>';
  }
  h += '</section>';
  const y = app.progressScroll || 0;
  setScreen(h);
  if (y) window.scrollTo(0, y);
}

function renderDetail(id) {
  const e = findHistory(id);
  if (!e) return go('progress', {}, { replace: true });
  const g = byId[e.gameId];
  let h = `<section class="screen detail"><header class="topbar"><button type="button" class="btn back" data-action="back" aria-label="${esc(S.detail.back)}">${icon('back')}</button><h1>${esc(g ? g.title : e.gameId)}</h1></header>`;
  h += `<p class="muted">${esc(localTime(e.startedAt))} · ${esc(S.mode[e.mode])}${e.difficulty && e.difficulty !== 'none' ? ` · ${esc(S.difficulty[e.difficulty])}` : ''}${optionText(g, e.options) ? ` · ${esc(optionText(g, e.options))}` : ''}</p>`;
  if (e.status === 'abandoned') h += `<p class="banner warn">${esc(e.abandonReason === 'rules-changed' ? S.detail.abandonedRulesChanged : S.detail.abandonedQuit)}</p>`;
  if (!g) {
    h += '</section>';
    return setScreen(h);
  }
  const p = g.personalities[e.personality];
  if (p) h += `<p><strong>${esc(S.detail.personality)}:</strong> ${esc(p.name)}${esc(S.opponentWithLabel(p, e.difficulty))}. ${esc(p.rule)}</p>`;
  if (!e.rounds.length || !e.state) {
    h += `<p>${esc(S.detail.noRounds)}</p>`;
  } else if (e.status === 'completed') {
    const { debriefHtml } = window.__gttPlay;
    h += debriefHtml(app, e, { forDetail: true });
  } else {
    h += g.debrief(e.state, { personality: p, partial: true }).details;
  }
  if (e.lessonCheck) h += `<p>${esc(S.detail.lessonAnswered(e.lessonCheck.answered, e.lessonCheck.correct))}</p>`;
  h += '</section>';
  setScreen(h);
}

// ---- Settings -----------------------------------------------------------------

function renderSettings() {
  if (!store.data) store.init();
  const s = store.data.settings;
  const sel = (name, items, val) =>
    `<select name="${name}" id="set-${name}">${items.map(([v, l]) => `<option value="${v}"${v === val ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  const canShare = !!(navigator.canShare && window.File && navigator.canShare({ files: [new File(['{}'], 'x.json', { type: 'application/json' })] }));
  const versions = gameList()
    .map((g) => `<li>${esc(g.title)}: ${g.rulesVersion}</li>`)
    .join('');
  setScreen(`<section class="screen settings narrow"><header class="topbar"><button type="button" class="btn back" data-action="back" aria-label="${esc(S.settings.back)}">${icon('back')}</button><h1>${esc(S.settings.title)}</h1></header>
    <form id="settings-form" class="settings-form">
      <div class="field"><label for="set-turnTimer">${esc(S.settings.timer)}</label>${sel('turnTimer', [['off', S.settings.off], ['on', S.settings.on]], s.turnTimer ? 'on' : 'off')}<p class="muted small">${esc(S.settings.timerHelp)}</p></div>
      <div class="field"><label for="set-reduceMotion">${esc(S.settings.reduceMotion)}</label>${sel('reduceMotion', [['system', S.settings.followSystem], ['on', S.settings.on]], s.reduceMotion)}</div>
      <div class="field"><label for="set-animations">${esc(S.settings.animations)}</label>${sel('animations', [['full', S.settings.animFull], ['off', S.settings.off]], s.animations || 'full')}<p class="muted small">${esc(S.settings.animationsHelp)}</p></div>
      <div class="field"><label for="set-confirmMoves">${esc(S.settings.confirmMoves)}</label>${sel('confirmMoves', [['on', S.settings.confirmOn], ['off', S.settings.confirmOff]], s.confirmMoves || 'on')}<p class="muted small">${esc(S.settings.confirmHelp)}</p></div>
      <div class="field"><label for="set-theme">${esc(S.settings.theme)}</label>${sel('theme', [['system', S.settings.followSystem], ['light', S.settings.light], ['dark', S.settings.dark]], s.theme)}</div>
    </form>
    <h2>${esc(S.settings.install)}</h2>${installBlock('settings')}
    <h2>${esc(S.settings.offline)}</h2><p id="offline-status" role="status">${esc(S.settings.offlineChecking)}</p>
    <h2>${esc(S.settings.backup)}</h2>
    <p class="note">${esc(S.settings.dataNote)}</p>
    <div class="actions wrap">
      <button type="button" class="btn" data-action="export">${esc(S.settings.exportBackup)}</button>
      ${canShare ? `<button type="button" class="btn" data-action="share">${esc(S.settings.shareBackup)}</button>` : ''}
      <button type="button" class="btn" data-action="import">${esc(S.settings.importBackup)}</button>
      <input type="file" id="import-file" accept=".json,application/json" hidden>
      <button type="button" class="btn danger" data-action="clear">${esc(S.settings.clearAll)}</button>
    </div>
    <p id="import-result" role="status" class="small"></p>
    <h2>${esc(S.settings.about)}</h2>
    <p>${esc(S.settings.version(APP_VERSION))}</p>
    <p>${esc(S.settings.rulesVersions)}:</p><ul class="small">${versions}</ul>
    <p class="muted">${esc(S.settings.openSource)}</p>
  </section>`);
  showOfflineStatus();
  $('#settings-form').addEventListener('change', (e) => {
    const t = e.target;
    if (t.name === 'turnTimer') s.turnTimer = t.value === 'on';
    if (t.name === 'reduceMotion') s.reduceMotion = t.value;
    if (t.name === 'animations') s.animations = t.value;
    if (t.name === 'confirmMoves') s.confirmMoves = t.value;
    if (t.name === 'theme') s.theme = t.value;
    save();
    applyAppearance(s);
  });
  $('#import-file').addEventListener('change', onImportFile);
}

function backupName() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `game-theory-trainer-backup-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}.json`;
}

function backupText() {
  return JSON.stringify(store.data || {}, null, 1);
}

async function onImportFile(e) {
  const file = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!file) return;
  const text = await file.text();
  const r = parseBackup(text, GAME_ORDER);
  const out = $('#import-result');
  let msg;
  if (!r.ok) {
    msg = r.kind === 'json' ? S.settings.importNotJson : r.kind === 'version' ? S.settings.importVersion : S.settings.importInvalid(r.reason);
  } else {
    if (!store.data) store.init();
    const m = mergeHistory(store.data.history, r.history);
    store.data.history = m.history;
    save();
    msg = S.settings.imported(m.added, m.skipped);
  }
  if (out) out.textContent = msg;
  announce(msg);
}

async function clearAll() {
  const a = await dialog({
    body: S.settings.clear1,
    buttons: [
      { label: S.settings.exportFirst, value: 'export' },
      { label: S.settings.cancel, value: 'cancel', style: 'primary' },
      { label: S.settings.continue, value: 'continue', style: 'danger' },
    ],
  });
  if (a === 'export') return download(backupName(), backupText());
  if (a !== 'continue') return;
  const b = await dialog({
    body: S.settings.clear2,
    buttons: [
      { label: S.settings.cancel, value: 'cancel', style: 'primary' },
      { label: S.settings.deleteAll, value: 'delete', style: 'danger' },
    ],
  });
  if (b !== 'delete') return;
  store.clearAll();
  app.firstLaunch = true;
  go('welcome', {}, { replace: true });
}

// ---- Screen height ----------------------------------------------------------------
// Home and setup fill exactly the visible screen. The visible height is read from the
// browser, so the phone's own bars (status bar, navigation bar) never cover the app.
function setAppHeight() {
  const h = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
  if (h) document.documentElement.style.setProperty('--app-h', `${Math.round(h)}px`);
}
setAppHeight();
window.addEventListener('resize', setAppHeight);
if (window.visualViewport) window.visualViewport.addEventListener('resize', setAppHeight);

// ---- Global click handling --------------------------------------------------------

document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-action]');
  if (!el || !app.control) return;
  const a = el.dataset.action;
  switch (a) {
    case 'start-app':
      store.init();
      store.data.persist = app.persistResult === undefined ? null : app.persistResult;
      save();
      app.firstLaunch = false;
      go('home', {}, { replace: true });
      break;
    case 'nav':
      if (app.route.screen === 'progress') app.progressScroll = window.scrollY;
      go(el.dataset.to);
      break;
    case 'back':
      history.back();
      break;
    case 'choose':
      go('setup', { gameId: el.dataset.game });
      break;
    case 'resume':
      resume();
      break;
    case 'abandon':
      abandonInProgress('quit', false);
      render();
      break;
    case 'discard':
      abandonInProgress('rules-changed', false);
      render();
      break;
    case 'detail':
      app.progressScroll = window.scrollY;
      go('detail', { historyId: el.dataset.id });
      break;
    case 'install':
      if (app.install.event) {
        app.install.event.prompt();
        try {
          await app.install.event.userChoice;
        } catch {
          /* ignore */
        }
      }
      break;
    case 'export':
      download(backupName(), backupText());
      break;
    case 'share': {
      const file = new File([backupText()], backupName(), { type: 'application/json' });
      try {
        await navigator.share({ files: [file], title: backupName() });
      } catch {
        /* cancelled */
      }
      break;
    }
    case 'import':
      $('#import-file').click();
      break;
    case 'clear':
      clearAll();
      break;
    case 'dismiss':
      store.dismiss(el.dataset.notice);
      render();
      break;
    case 'reload':
      location.reload();
      break;
    case 'update':
      if (app.update.worker) app.update.worker.postMessage({ type: 'SKIP_WAITING' });
      break;
    default:
      break;
  }
});

// ---- Install ------------------------------------------------------------------------

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  app.install.event = e;
  if (['welcome', 'settings'].includes(app.route.screen)) render();
});
window.addEventListener('appinstalled', () => {
  app.install.event = null;
  if (['welcome', 'settings'].includes(app.route.screen)) render();
});

// ---- Service worker and updates ---------------------------------------------------------

function setWaiting(w) {
  app.update.worker = w;
  if (app.route.screen === 'home') render();
}

// Settings: say whether the app is saved on this device for use without a connection.
async function offlineStatus() {
  if (!('serviceWorker' in navigator) || !('caches' in window)) return S.settings.offlineUnsupported;
  const ctl = navigator.serviceWorker.controller;
  if (!ctl) return S.settings.offlineNotYet;
  const st = await new Promise((resolve) => {
    const ch = new MessageChannel();
    const t = setTimeout(() => resolve(null), 3000);
    ch.port1.onmessage = (e) => { clearTimeout(t); resolve(e.data); };
    ctl.postMessage({ type: 'OFFLINE_STATUS' }, [ch.port2]);
  });
  if (!st || !st.total) return S.settings.offlineNotYet;
  return st.saved >= st.total ? S.settings.offlineReady(st.total) : S.settings.offlinePartial(st.saved, st.total);
}

function showOfflineStatus() {
  offlineStatus().then((t) => {
    const el = document.getElementById('offline-status');
    if (el) el.textContent = t;
  }).catch(() => {});
}

async function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  try {
    const reg = await navigator.serviceWorker.register('./sw.js');
    if (reg.waiting && navigator.serviceWorker.controller) setWaiting(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      if (!w) return;
      w.addEventListener('statechange', () => {
        if (w.state === 'installed' && navigator.serviceWorker.controller) setWaiting(w);
      });
    });
    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloading || !app.update.worker) return;
      reloading = true;
      location.replace(location.pathname);
    });
    // Look for a new version now and then while the app is open.
    setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000);
  } catch {
    /* offline first load or unsupported */
  }
}

// ---- Two windows --------------------------------------------------------------------------

const windowId = Math.random().toString(36).slice(2);
let bus = null;
function busPost(msg) {
  msg.from = windowId;
  if (bus) bus.postMessage(msg);
  else {
    try {
      localStorage.setItem('gtt.msg', JSON.stringify({ ...msg, t: Date.now() }));
    } catch {
      /* ignore */
    }
  }
}
function onBus(msg) {
  if (!msg || msg.from === windowId) return;
  if (msg.type === 'hello' && app.control) busPost({ type: 'active' });
  if (msg.type === 'active' && app.control && app.justOpened) loseControl();
  if (msg.type === 'take' && app.control) loseControl();
}
function loseControl() {
  if (!app.control) return;
  app.control = false;
  stopPlay();
  closeAllDialogs();
  renderNotice();
}
function renderNotice() {
  setScreen(`<section class="screen narrow notice"><h1>${esc(S.twoWindows.notice)}</h1><div class="actions"><button type="button" class="btn primary" id="use-here">${esc(S.twoWindows.useHere)}</button></div></section>`);
  $('#use-here').addEventListener('click', () => {
    busPost({ type: 'take' });
    // Re-read storage: the other window may have saved since this one loaded.
    location.replace(location.pathname);
  });
}
function setupBus() {
  if ('BroadcastChannel' in window) {
    bus = new BroadcastChannel('gtt');
    bus.onmessage = (e) => onBus(e.data);
  } else {
    window.addEventListener('storage', (e) => {
      if (e.key === 'gtt.msg' && e.newValue) {
        try {
          onBus(JSON.parse(e.newValue));
        } catch {
          /* ignore */
        }
      }
    });
  }
  app.justOpened = true;
  busPost({ type: 'hello' });
  setTimeout(() => {
    app.justOpened = false;
  }, 1500);
}

// ---- Page lifecycle -------------------------------------------------------------------------

function flush() {
  if (app.control && store.data) store.save();
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') flush();
});
window.addEventListener('pagehide', flush);

// ---- Boot ------------------------------------------------------------------------------------

function boot() {
  if (app.firstLaunch && store.available) {
    askPersist(store).then((r) => {
      app.persistResult = r;
    });
  }
  // Rules changed by an update are handled on Home through the resume card.
  const screen = app.firstLaunch && store.available ? 'welcome' : 'home';
  if (!store.data && !store.available) store.data = { ...createMemoryData() };
  history.replaceState({ screen, params: {}, gtt: true }, '');
  show(screen, {});
  setupBus();
  registerSW();
  window.__gttApp = app;
}

function createMemoryData() {
  // No storage at all: keep state in memory only.
  return {
    schemaVersion: 1,
    createdAt: new Date().toISOString(),
    settings: { turnTimer: false, reduceMotion: 'system', animations: 'full', confirmMoves: 'on', theme: 'system', lastSetup: {} },
    inProgress: null,
    history: [],
    lastPersonality: {},
  };
}

export { S, byId, store, makeRng, streamSeed, shuffle };
boot();
