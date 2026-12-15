// HTML helpers that game boards and debriefs share. They return strings;
// every value that comes from state is escaped.

import { esc, fmt } from '../lib/util.js';

/**
 * A round-by-round strip. rows: [{ label, cells: [{ text, tone, note, title }] }]
 * tone: 'good' | 'bad' | 'mid' | 'neutral'. note: small word under the cell.
 * The text inside each cell is always a word or letter, so colour is never the only signal.
 */
export function strip(rows, { roundLabel = 'Round', numbers = true } = {}) {
  const n = Math.max(0, ...rows.map((r) => r.cells.length));
  let h = '<div class="strip-wrap"><table class="strip"><thead><tr><th scope="col"><span class="sr-only">Player</span></th>';
  for (let i = 0; i < n; i++) h += `<th scope="col" title="${esc(roundLabel)} ${i + 1}">${numbers ? i + 1 : ''}</th>`;
  h += '</tr></thead><tbody>';
  for (const row of rows) {
    h += `<tr><th scope="row">${esc(row.label)}</th>`;
    for (let i = 0; i < n; i++) {
      const c = row.cells[i];
      if (!c) {
        h += '<td></td>';
        continue;
      }
      const cls = ['cell', `tone-${c.tone || 'neutral'}`, c.outline ? 'outlined' : ''].join(' ');
      h += `<td><span class="${cls}" title="${esc(c.title || '')}">${esc(c.text)}</span>${c.note ? `<span class="cell-note">${esc(c.note)}</span>` : ''}</td>`;
    }
    h += '</tr>';
  }
  h += '</tbody></table></div>';
  return h;
}

/** A 2x2 payoff table, with (you, AI) in each cell. */
export function payoffTable({ youLabels, aiLabels, cells, caption, highlight }) {
  let h = `<table class="payoff"><caption>${esc(caption || 'Points per round (you, AI)')}</caption><thead><tr><th></th>`;
  for (const a of aiLabels) h += `<th scope="col">${esc(a)}</th>`;
  h += '</tr></thead><tbody>';
  youLabels.forEach((y, i) => {
    h += `<tr><th scope="row">${esc(y)}</th>`;
    aiLabels.forEach((_, j) => {
      const [p, q] = cells[i][j];
      const hl = highlight && highlight[0] === i && highlight[1] === j ? ' class="hl"' : '';
      h += `<td${hl}>${fmt(p)}, ${fmt(q)}</td>`;
    });
    h += '</tr>';
  });
  h += '</tbody></table>';
  return h;
}

/** A simple data table. */
export function table(headers, rows, { caption } = {}) {
  let h = `<div class="table-wrap"><table class="data">${caption ? `<caption>${esc(caption)}</caption>` : ''}<thead><tr>`;
  for (const x of headers) h += `<th scope="col">${esc(x)}</th>`;
  h += '</tr></thead><tbody>';
  for (const r of rows) h += `<tr>${r.map((c) => `<td>${typeof c === 'object' && c && c.html ? c.html : esc(c)}</td>`).join('')}</tr>`;
  h += '</tbody></table></div>';
  return h;
}

/** A labelled fact line. */
export function fact(label, value) {
  return `<p class="fact"><span class="fact-label">${esc(label)}</span> <span class="fact-value">${esc(value)}</span></p>`;
}

export function para(text) {
  return `<p>${esc(text)}</p>`;
}

/** Result of the last round, shown above the controls. */
export function lastResult(text, tone = 'neutral') {
  return `<div class="last-result tone-${tone}" role="status">${esc(text)}</div>`;
}

/** Simple SVG line chart. series: [{ label, points: [y...], style }]. */
export function lineChart({ series, yMax, yMin = 0, xLabels, title, markers = [] }) {
  const W = 320;
  const H = 160;
  const padL = 34;
  const padB = 22;
  const padT = 10;
  const n = Math.max(...series.map((s) => s.points.length), 2);
  const x = (i) => padL + (i * (W - padL - 8)) / Math.max(1, n - 1);
  const y = (v) => padT + (H - padT - padB) * (1 - (v - yMin) / (yMax - yMin || 1));
  let g = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">`;
  for (const t of [yMin, (yMin + yMax) / 2, yMax]) {
    g += `<line class="grid" x1="${padL}" x2="${W - 8}" y1="${y(t)}" y2="${y(t)}"/><text class="axis" x="${padL - 4}" y="${y(t) + 4}" text-anchor="end">${fmt(t)}</text>`;
  }
  series.forEach((s, k) => {
    const pts = s.points.map((v, i) => `${x(i)},${y(v)}`).join(' ');
    g += `<polyline class="series s${k}${s.dashed ? ' dashed' : ''}" fill="none" points="${pts}"/>`;
  });
  for (const m of markers) {
    g += `<circle class="marker" cx="${x(m.x)}" cy="${y(m.y)}" r="4"><title>${esc(m.label || '')}</title></circle>`;
  }
  if (xLabels) {
    xLabels.forEach((lab, i) => {
      if (lab !== '') g += `<text class="axis" x="${x(i)}" y="${H - 6}" text-anchor="middle">${esc(lab)}</text>`;
    });
  }
  g += '</svg>';
  const legend = series.map((s, k) => `<span class="legend-item"><span class="swatch s${k}${s.dashed ? ' dashed' : ''}"></span>${esc(s.label)}</span>`).join('');
  return `<figure class="chart-fig">${g}<figcaption>${legend}</figcaption></figure>`;
}
