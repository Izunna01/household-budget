// HomeLedger charts — small, dependency-free charts drawn with plain
// HTML and inline SVG, so the site needs no chart library at all.

import { naira } from './store.js';

const PALETTE = [
  '#14532d', '#d97706', '#1d4ed8', '#b3261e', '#7c3aed',
  '#0e7490', '#be185d', '#65a30d', '#92400e', '#334155',
  '#a16207', '#6d28d9',
];

/** Paired monthly bars: income in green, spending in amber. */
export function monthlyBars(history) {
  const max = Math.max(...history.flatMap((m) => [m.income, m.spending]), 1);
  const cols = history
    .map((m) => {
      const incomeH = Math.max(3, Math.round((m.income / max) * 150));
      const spendH = Math.max(3, Math.round((m.spending / max) * 150));
      return `<div class="chart-col">
        <div class="chart-pair">
          <div class="chart-bar" style="height:${incomeH}px" title="Income ${naira(m.income)}"></div>
          <div class="chart-bar spend" style="height:${spendH}px" title="Spending ${naira(m.spending)}"></div>
        </div>
        <span class="chart-label">${m.month}</span>
      </div>`;
    })
    .join('');
  return `<div class="chart" role="img" aria-label="Monthly income and spending, June to November 2026">${cols}</div>
    <p class="legend"><span><i style="background:#14532d"></i>Income</span><span><i style="background:#d97706"></i>Spending</span></p>`;
}

/** Category donut: a conic-gradient disc plus a key with the figures. */
export function categoryDonut(rows) {
  const total = rows.reduce((sum, r) => sum + r.spent, 0) || 1;
  let angle = 0;
  const stops = rows.map((r, i) => {
    const share = (r.spent / total) * 360;
    const color = PALETTE[i % PALETTE.length];
    const stop = `${color} ${angle.toFixed(1)}deg ${(angle + share).toFixed(1)}deg`;
    angle += share;
    return stop;
  });
  const disc = `background: conic-gradient(${stops.join(', ')});`;
  const key = rows
    .map((r, i) => {
      const pct = Math.round((r.spent / total) * 100);
      return `<li><i style="background:${PALETTE[i % PALETTE.length]}"></i>${r.category} · ${pct}%<b>${naira(r.spent)}</b></li>`;
    })
    .join('');
  return `<div class="donut-wrap">
    <div class="donut" style="${disc}" role="img" aria-label="Spending by category, November 2026"></div>
    <ul class="donut-key">${key}</ul>
  </div>`;
}

/** A thin horizontal bar used for budget progress. */
export function budgetBar(pct) {
  const cls = pct > 100 ? 'over' : pct >= 85 ? 'warn' : '';
  const width = Math.min(100, pct);
  return `<div class="bar-track"><div class="bar-fill ${cls}" style="width:${width}%"></div></div>`;
}
