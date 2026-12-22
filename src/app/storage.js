// Storage: one localStorage key, gtt.v1, holding JSON (01-app-wide.md, section 10).
// Pure functions for validation, merging and stats are exported for tests.

export const KEY = 'gtt.v1';
export const SCHEMA_VERSION = 1;
export const HISTORY_LIMIT = 500;

export function emptyData(now = new Date()) {
  return {
    schemaVersion: SCHEMA_VERSION,
    createdAt: now.toISOString(),
    settings: { turnTimer: false, reduceMotion: 'system', animations: 'full', confirmMoves: 'on', theme: 'system', homeCard: null, lastSetup: {} },
    inProgress: null,
    history: [],
    lastPersonality: {},
    persist: null,
  };
}

const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const isStr = (x) => typeof x === 'string';
const isNum = (x) => typeof x === 'number' && Number.isFinite(x);

/** Check one history entry. Returns null if valid, or a short reason. */
export function entryProblem(e, knownGames) {
  if (!isObj(e)) return 'an entry is not an object';
  if (!isStr(e.id) || !e.id) return 'an entry has no id';
  if (!isStr(e.gameId) || (knownGames && !knownGames.includes(e.gameId))) return `entry ${e.id} has an unknown game`;
  if (!isNum(e.rulesVersion)) return `entry ${e.id} has no rules version`;
  if (!['completed', 'abandoned'].includes(e.status)) return `entry ${e.id} has an unknown status`;
  if (!['win', 'coach'].includes(e.mode)) return `entry ${e.id} has an unknown mode`;
  if (!isStr(e.startedAt) || Number.isNaN(Date.parse(e.startedAt))) return `entry ${e.id} has a bad start time`;
  if (!isNum(e.seed)) return `entry ${e.id} has no seed`;
  if (!Array.isArray(e.rounds)) return `entry ${e.id} has no rounds`;
  if (e.status === 'completed') {
    if (!isObj(e.score) || !isNum(e.score.you) || !isNum(e.score.ai)) return `entry ${e.id} has no score`;
  }
  if (e.lessonCheck !== null && e.lessonCheck !== undefined) {
    if (!isObj(e.lessonCheck) || !isStr(e.lessonCheck.answered) || typeof e.lessonCheck.correct !== 'boolean') return `entry ${e.id} has a bad lesson check`;
  }
  return null;
}

/** Validate the whole stored object. Returns null if valid, or a reason. */
export function dataProblem(d, knownGames) {
  if (!isObj(d)) return 'not an object';
  if (!isNum(d.schemaVersion)) return 'no schema version';
  if (!isObj(d.settings)) return 'no settings';
  if (!Array.isArray(d.history)) return 'no history';
  for (const e of d.history) {
    const p = entryProblem(e, knownGames);
    if (p) return p;
  }
  return null;
}

/** Fill in any missing settings with defaults. */
export function normalise(d) {
  const base = emptyData();
  d.settings = { ...base.settings, ...d.settings, lastSetup: { ...(d.settings.lastSetup || {}) } };
  if (!isObj(d.lastPersonality)) d.lastPersonality = {};
  if (d.inProgress === undefined) d.inProgress = null;
  return d;
}

/**
 * Keep at most HISTORY_LIMIT entries: delete the oldest abandoned game first,
 * then the oldest completed game.
 */
export function prune(history, limit = HISTORY_LIMIT) {
  const h = history.slice();
  const byAge = (a, b) => Date.parse(a.endedAt || a.startedAt) - Date.parse(b.endedAt || b.startedAt);
  while (h.length > limit) {
    const abandoned = h.filter((e) => e.status === 'abandoned').sort(byAge);
    const victim = abandoned[0] || h.slice().sort(byAge)[0];
    h.splice(h.indexOf(victim), 1);
  }
  return h;
}

/** Merge imported history by id. Returns { history, added, skipped }. */
export function mergeHistory(current, incoming) {
  const ids = new Set(current.map((e) => e.id));
  let added = 0;
  let skipped = 0;
  const out = current.slice();
  for (const e of incoming) {
    if (ids.has(e.id)) {
      skipped++;
      continue;
    }
    ids.add(e.id);
    out.push(e);
    added++;
  }
  return { history: prune(out), added, skipped };
}

/** Parse and check an imported backup. Returns { ok, history } or { ok: false, reason, kind }. */
export function parseBackup(text, knownGames) {
  let d;
  try {
    d = JSON.parse(text);
  } catch {
    return { ok: false, kind: 'json' };
  }
  if (!isObj(d) || !isNum(d.schemaVersion)) return { ok: false, kind: 'invalid', reason: 'it has no schema version' };
  if (d.schemaVersion > SCHEMA_VERSION) return { ok: false, kind: 'version' };
  if (!Array.isArray(d.history)) return { ok: false, kind: 'invalid', reason: 'it has no game history' };
  for (const e of d.history) {
    const p = entryProblem(e, knownGames);
    if (p) return { ok: false, kind: 'invalid', reason: p };
  }
  return { ok: true, history: d.history };
}

/** Per-game, per-mode, per-option stats (01-app-wide.md, 8.3). */
export function statsFor(history, gameId) {
  const groups = {};
  for (const e of history) {
    if (e.gameId !== gameId) continue;
    const key = `${e.mode}|${JSON.stringify(e.options || {})}`;
    const g = (groups[key] ||= { mode: e.mode, options: e.options || {}, played: 0, completed: 0, best: null, total: 0, diffTotal: 0, diffCount: 0, bestRating: null, ratingTotal: 0, ratingCount: 0 });
    g.played++;
    if (e.status !== 'completed') continue;
    g.completed++;
    const s = e.score.you;
    g.best = g.best === null ? s : Math.max(g.best, s);
    g.total += s;
    if (isNum(e.rating)) {
      g.bestRating = g.bestRating === null ? e.rating : Math.max(g.bestRating, e.rating);
      g.ratingTotal += e.rating;
      g.ratingCount++;
    }
    if (e.benchmarks && isNum(e.benchmarks.textbook)) {
      g.diffTotal += s - e.benchmarks.textbook;
      g.diffCount++;
    }
  }
  return Object.values(groups).map((g) => ({
    mode: g.mode,
    options: g.options,
    played: g.played,
    completed: g.completed,
    best: g.best,
    average: g.completed ? g.total / g.completed : null,
    vsTextbook: g.diffCount ? g.diffTotal / g.diffCount : null,
    bestRating: g.bestRating,
    avgRating: g.ratingCount ? g.ratingTotal / g.ratingCount : null,
  }));
}

/**
 * Numbers for a home card (01-app-wide.md, 9.1): finished games, the date of
 * the last one, and the best rating at each level. Play to win and Coach me
 * are kept apart, so a coached best never stands in for a best score.
 */
export function tileStats(history, gameId) {
  const out = { finished: 0, last: null, levels: {} };
  for (const e of history) {
    if (e.gameId !== gameId || e.status !== 'completed') continue;
    out.finished++;
    const at = e.endedAt || e.startedAt;
    if (at && (!out.last || at > out.last)) out.last = at;
    if (!isNum(e.rating)) continue;
    const lv = (out.levels[e.difficulty || 'none'] ||= { win: null, coach: null });
    const k = e.mode === 'coach' ? 'coach' : 'win';
    lv[k] = lv[k] === null ? e.rating : Math.max(lv[k], e.rating);
  }
  return out;
}

/** Progress status: notPlayed, played, passed (01-app-wide.md, section 9). */
export function statusFor(history, gameId) {
  const done = history.filter((e) => e.gameId === gameId && e.status === 'completed');
  if (!done.length) return 'notPlayed';
  if (done.some((e) => e.lessonCheck && e.lessonCheck.correct)) return 'passed';
  return 'played';
}

// ---- Browser storage access -------------------------------------------------

function ls() {
  try {
    const s = globalThis.localStorage;
    const probe = 'gtt.probe';
    s.setItem(probe, '1');
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}

/**
 * The live store used by the app. `data` is null before the player taps
 * Start on first launch.
 */
export function createStore(knownGames) {
  const store = {
    data: null,
    available: false,
    readOnly: false, // data saved by a newer version
    notices: [], // 'corrupt' | 'newer' | 'noStorage' | 'full'
    full: false,
    listeners: new Set(),
  };
  const s = ls();
  store.available = !!s;
  if (!s) {
    store.notices.push('noStorage');
  } else {
    const raw = s.getItem(KEY);
    if (raw !== null) {
      let d = null;
      try {
        d = JSON.parse(raw);
      } catch {
        d = null;
      }
      if (d && isNum(d.schemaVersion) && d.schemaVersion > SCHEMA_VERSION) {
        store.readOnly = true;
        store.notices.push('newer');
        store.data = emptyData();
      } else if (!d || dataProblem(d, knownGames)) {
        try {
          s.setItem(`gtt.corrupt.${Date.now()}`, raw);
        } catch {
          /* keep going */
        }
        try {
          s.removeItem(KEY);
        } catch {
          /* keep going */
        }
        store.data = emptyData();
        store.notices.push('corrupt');
        store.pendingFirstWrite = true;
      } else {
        store.data = normalise(d);
      }
    }
  }

  store.save = function save() {
    if (!store.data || store.readOnly || !s) return true;
    try {
      s.setItem(KEY, JSON.stringify(store.data));
      if (store.full) {
        store.full = false;
        store.notices = store.notices.filter((n) => n !== 'full');
      }
      return true;
    } catch (err) {
      store.full = true;
      if (!store.notices.includes('full')) store.notices.push('full');
      store.emit();
      return false;
    }
  };

  /** Called when the player taps Start on Welcome. */
  store.init = function init() {
    if (!store.data) store.data = emptyData();
    store.save();
  };

  store.clearAll = function clearAll() {
    if (s) {
      const keys = [];
      for (let i = 0; i < s.length; i++) {
        const k = s.key(i);
        if (k === KEY || (k && k.startsWith('gtt.corrupt.'))) keys.push(k);
      }
      for (const k of keys) s.removeItem(k);
    }
    store.data = null;
    store.notices = store.notices.filter((n) => n === 'noStorage');
  };

  store.dismiss = function dismiss(notice) {
    store.notices = store.notices.filter((n) => n !== notice);
  };

  store.on = (fn) => store.listeners.add(fn);
  store.emit = () => store.listeners.forEach((fn) => fn());
  return store;
}

/** Ask once for persistent storage, recording the answer. */
export async function askPersist(store) {
  try {
    if (!navigator.storage || !navigator.storage.persist) return null;
    return await navigator.storage.persist();
  } catch {
    return null;
  }
}
