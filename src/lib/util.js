// Small helpers shared by the app and the games. No DOM access here.

/** Round to one decimal place, half away from zero (00-overview.md, section 6). */
export function round1(x) {
  const sign = x < 0 ? -1 : 1;
  const a = Math.abs(x);
  // Add a tiny epsilon so values like 1.05 that are stored as 1.0499999 round up.
  return (sign * Math.round(a * 10 + 1e-9)) / 10;
}

/** Format a score for display: whole numbers without ".0", otherwise one decimal. */
export function fmt(x) {
  if (x === null || x === undefined || Number.isNaN(x)) return '–';
  const r = round1(x);
  const s = Number.isInteger(r) ? String(r) : r.toFixed(1);
  return s.replace('-', '−');
}

/** Deep copy of plain JSON data. */
export function clone(x) {
  return x === undefined ? undefined : JSON.parse(JSON.stringify(x));
}

/** Escape text for safe use inside HTML. */
export function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Fill {name} placeholders in a template. */
export function tpl(text, vars = {}) {
  return text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

/**
 * Parse a whole-number input (01-app-wide.md, section 19).
 * Spaces around the number are ignored, leading zeros are removed.
 * Returns { ok: true, value } or { ok: false }.
 */
export function parseWhole(raw) {
  if (typeof raw === 'number') {
    return Number.isInteger(raw) ? { ok: true, value: raw } : { ok: false };
  }
  if (raw === null || raw === undefined) return { ok: false };
  const s = String(raw).trim();
  if (!/^\d+$/.test(s)) return { ok: false };
  const value = parseInt(s, 10);
  if (!Number.isSafeInteger(value)) return { ok: false };
  return { ok: true, value };
}

/** Validate a whole number in [min, max] with the standard message. */
export function wholeInRange(raw, min, max, message) {
  const p = parseWhole(raw);
  const msg = message || `Enter a whole number from ${min} to ${max}.`;
  if (!p.ok || p.value < min || p.value > max) return { ok: false, message: msg };
  return { ok: true, value: p.value };
}

/** Join a list in plain English: "4, 5 and 6". */
export function listText(items) {
  const a = items.map(String);
  if (a.length === 0) return 'nothing';
  if (a.length === 1) return a[0];
  return `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`;
}

export function sum(a) {
  return a.reduce((s, x) => s + x, 0);
}

export function plural(n, one, many) {
  return `${n} ${n === 1 ? one : many || one + 's'}`;
}

/** Outcome of totals for the human. */
export function compareOutcome(you, ai) {
  const a = round1(you);
  const b = round1(ai);
  return a > b ? 'won' : a < b ? 'lost' : 'drew';
}

export function clamp(x, lo, hi) {
  return Math.max(lo, Math.min(hi, x));
}
