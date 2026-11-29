// HomeLedger views — one render function per page. Each returns the HTML
// for its page; main.js drops it into #view and wires the controls.

import {
  HOUSEHOLD,
  CATEGORIES,
  MONTHLY_HISTORY,
} from './data.js';
import {
  monthTotals,
  spendingByCategory,
  budgetProgress,
  allTransactions,
  allBudgets,
  allGoals,
  allBills,
  upcomingBills,
  monthlyHistory,
  naira,
  shortDate,
  escapeHtml,
} from './store.js';
import { monthlyBars, categoryDonut, budgetBar } from './charts.js';

const MONTH = HOUSEHOLD.monthKey;

function statCard(label, value, note, cls = '') {
  return `<div class="card">
    <p class="stat-label">${label}</p>
    <p class="stat-value ${cls}">${value}</p>
    <p class="stat-note">${note}</p>
  </div>`;
}

function recentRows(txs) {
  return txs
    .slice(0, 5)
    .map(
      (t) => `<tr>
        <td data-label="Date" class="nowrap">${shortDate(t.date)}</td>
        <td data-label="What">${escapeHtml(t.description)}</td>
        <td data-label="Category"><span class="tag${t.type === 'income' ? ' income' : ''}">${t.category}</span></td>
        <td data-label="Amount" class="num ${t.type === 'income' ? 'positive' : ''}">${t.type === 'income' ? '+' : '−'}${naira(t.amount)}</td>
      </tr>`,
    )
    .join('');
}

// --- Dashboard -------------------------------------------------------

export function dashboardView() {
  const totals = monthTotals(MONTH);
  const byCat = spendingByCategory(MONTH);
  const top = byCat.slice(0, 5);
  const maxTop = Math.max(...top.map((r) => r.spent), 1);
  const upcoming = upcomingBills().slice(0, 3);
  const dueSoon = upcomingBills().reduce((sum, b) => sum + b.amount, 0);
  const rate = totals.income > 0 ? Math.round(((totals.saved) / totals.income) * 100) : 0;

  const topBars = top
    .map(
      (r) => `<div class="bar-row">
        <span class="bar-name">${r.category}</span>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.round((r.spent / maxTop) * 100)}%"></div></div>
        <span class="bar-amount">${naira(r.spent)}</span>
      </div>`,
    )
    .join('');

  const billRows = upcoming
    .map(
      (b) => `<div class="bill-row">
        <div class="bill-main"><strong>${escapeHtml(b.name)}</strong><span>Due ${shortDate(b.due)} · ${b.cycle}</span></div>
        <span class="bill-amount">${naira(b.amount)}</span>
      </div>`,
    )
    .join('');

  return `
  <div class="page-head">
    <h1>November at a glance</h1>
    <p>${HOUSEHOLD.members}. ${naira(totals.income)} came in this month; the family spent ${naira(totals.spending)} and moved ${naira(totals.saved)} to savings.</p>
  </div>
  <div class="grid grid-4">
    ${statCard('Income', naira(totals.income), 'Salary ₦850,000 · freelance ₦120,000 · interest ₦8,400', 'positive')}
    ${statCard('Spending', naira(totals.spending), `${totals.count} transactions this month`, 'negative')}
    ${statCard('Left over', naira(totals.balance), totals.balance >= 0 ? 'After spending and savings' : 'Over budget this month', totals.balance >= 0 ? 'positive' : 'negative')}
    ${statCard('Saved', naira(totals.saved), `${rate}% of income went to the emergency fund`)}
  </div>
  <div class="grid grid-2" style="margin-top:16px">
    <section class="card">
      <div class="card-head"><h2>Where the money went</h2><a href="#/reports">Full report →</a></div>
      <p class="sub">Biggest spending categories, November 2026.</p>
      ${topBars}
    </section>
    <section class="card">
      <div class="card-head"><h2>Bills coming up</h2><a href="#/bills">All bills →</a></div>
      <p class="sub">${naira(dueSoon)} due before 10 December.</p>
      ${billRows}
    </section>
  </div>
  <section class="card" style="margin-top:16px">
    <div class="card-head"><h2>Latest transactions</h2><a href="#/transactions">All transactions →</a></div>
    <table class="responsive">
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>
      <tbody>${recentRows(allTransactions().filter((t) => t.date.startsWith(MONTH)))}</tbody>
    </table>
  </section>`;
}

// --- Transactions ----------------------------------------------------

export function transactionsView(filter, editTx) {
  const { search, category, month } = filter;
  let txs = allTransactions();
  if (month) txs = txs.filter((t) => t.date.startsWith(month));
  if (category) txs = txs.filter((t) => t.category === category);
  if (search) {
    const q = search.toLowerCase();
    txs = txs.filter(
      (t) => t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q),
    );
  }
  const spent = txs.filter((t) => t.type === 'expense' && t.category !== 'Savings').reduce((s, t) => s + t.amount, 0);
  const saved = txs.filter((t) => t.category === 'Savings').reduce((s, t) => s + t.amount, 0);
  const earned = txs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);

  const options = ['<option value="">All categories</option>']
    .concat(CATEGORIES.map((c) => `<option value="${c}"${c === category ? ' selected' : ''}>${c}</option>`))
    .join('');

  const rows = txs
    .map(
      (t) => `<tr>
        <td data-label="Date" class="nowrap">${shortDate(t.date)}</td>
        <td data-label="What">${escapeHtml(t.description)}</td>
        <td data-label="Category"><span class="tag${t.type === 'income' ? ' income' : ''}">${t.category}</span></td>
        <td data-label="Amount" class="num ${t.type === 'income' ? 'positive' : ''}">${t.type === 'income' ? '+' : '−'}${naira(t.amount)}</td>
        <td data-label="Actions" class="num nowrap">
          <button class="small secondary" data-action="edit-tx" data-id="${t.id}">Edit</button>
          <button class="small danger" data-action="delete-tx" data-id="${t.id}">Delete</button>
        </td>
      </tr>`,
    )
    .join('');

  const form = transactionForm(editTx);

  return `
  <div class="page-head">
    <h1>Transactions</h1>
    <p>Every naira in and out. Showing ${txs.length} transactions — ${naira(earned)} in, ${naira(spent)} spent${saved ? `, ${naira(saved)} moved to savings` : ''}.</p>
  </div>
  <form class="toolbar" id="tx-filter">
    <div class="field grow"><label for="f-search">Search</label><input id="f-search" name="search" type="search" placeholder="e.g. Shoprite, fuel, school" value="${escapeHtml(search)}"></div>
    <div class="field"><label for="f-category">Category</label><select id="f-category" name="category">${options}</select></div>
    <div class="field"><label for="f-month">Month</label><input id="f-month" name="month" type="month" value="${month}" min="2026-06" max="2026-11"></div>
    <div class="field"><label>&nbsp;</label><button type="submit">Filter</button></div>
  </form>
  <div class="grid grid-2" style="align-items:start">
    <section class="card">
      <h2>${txs.length ? 'Matching transactions' : 'No transactions match'}</h2>
      ${txs.length
        ? `<table class="responsive">
            <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th class="num">Actions</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>`
        : '<p class="empty">Nothing matches those filters. Try clearing the search or picking another month.</p>'}
    </section>
    <section class="card">${form}</section>
  </div>`;
}

function transactionForm(editTx) {
  const isEdit = Boolean(editTx);
  const t = editTx ?? { date: '2026-11-28', description: '', category: 'Groceries', type: 'expense', amount: '' };
  const catOptions = CATEGORIES.map(
    (c) => `<option value="${c}"${c === t.category ? ' selected' : ''}>${c}</option>`,
  ).join('');
  return `<h2>${isEdit ? 'Edit transaction' : 'Add a transaction'}</h2>
  <p class="sub">${isEdit ? 'Change any field and save — the figures update everywhere at once.' : 'Record money in or out as it happens.'}</p>
  <form class="inline-form" id="tx-form">
    ${isEdit ? `<input type="hidden" name="id" value="${t.id}">` : ''}
    <div class="form-row">
      <div><label for="tx-date">Date</label><input id="tx-date" name="date" type="date" value="${t.date}" required></div>
      <div><label for="tx-amount">Amount (₦)</label><input id="tx-amount" name="amount" type="number" min="1" step="1" value="${t.amount}" placeholder="25000" required></div>
    </div>
    <div><label for="tx-desc">What was it?</label><input id="tx-desc" name="description" type="text" value="${escapeHtml(t.description)}" placeholder="e.g. Shoprite — weekly shop" required></div>
    <div class="form-row">
      <div><label for="tx-category">Category</label><select id="tx-category" name="category">${catOptions}</select></div>
      <div><label for="tx-type">Type</label><select id="tx-type" name="type">
        <option value="expense"${t.type === 'expense' ? ' selected' : ''}>Spending</option>
        <option value="income"${t.type === 'income' ? ' selected' : ''}>Income</option>
      </select></div>
    </div>
    <div>
      <button type="submit">${isEdit ? 'Save changes' : 'Add transaction'}</button>
      ${isEdit ? ' <button type="button" class="secondary" data-action="cancel-edit">Cancel</button>' : ''}
    </div>
  </form>`;
}

// --- Budgets ---------------------------------------------------------

export function budgetsView() {
  const progress = budgetProgress(MONTH);
  const totalLimit = progress.reduce((s, p) => s + p.limit, 0);
  const totalSpent = progress.reduce((s, p) => s + p.spent, 0);
  const overall = totalLimit > 0 ? Math.round((totalSpent / totalLimit) * 100) : 0;
  const over = progress.filter((p) => p.left < 0);

  const rows = progress
    .map(
      (p) => `<div class="bar-row">
        <span class="bar-name">${p.category}<small>${p.left >= 0 ? `${naira(p.left)} left` : `${naira(-p.left)} over`}</small></span>
        ${budgetBar(p.pct)}
        <span class="bar-amount">${naira(p.spent)}<small>of ${naira(p.limit)} · ${p.pct}%</small></span>
      </div>`,
    )
    .join('');

  const editOptions = allBudgets()
    .map((b) => `<option value="${b.category}">${b.category} — now ${naira(b.limit)}</option>`)
    .join('');

  return `
  <div class="page-head">
    <h1>Budgets for November</h1>
    <p>${naira(totalSpent)} of ${naira(totalLimit)} planned spending used — ${overall}% of the month's budgets.${over.length ? ` ${over.length} categor${over.length === 1 ? 'y is' : 'ies are'} over budget.` : ' Nothing is over budget.'}</p>
  </div>
  ${over.length ? `<p class="notice">Over budget: ${over.map((p) => `${p.category} by ${naira(-p.left)}`).join('; ')}. Trim the next market run or move money from a category with room.</p>` : ''}
  <div class="grid grid-2" style="align-items:start">
    <section class="card">
      <h2>Each category</h2>
      <p class="sub">Bars turn amber past 85% and red once a budget is blown.</p>
      ${rows}
    </section>
    <section class="card">
      <h2>Change a budget</h2>
      <p class="sub">Pick a category, set its monthly limit, and the bars and the dashboard update straight away.</p>
      <form class="inline-form" id="budget-form">
        <div><label for="budget-category">Category</label><select id="budget-category" name="category">${editOptions}</select></div>
        <div><label for="budget-limit">New monthly limit (₦)</label><input id="budget-limit" name="limit" type="number" min="0" step="1000" placeholder="200000" required></div>
        <div><button type="submit">Save budget</button></div>
      </form>
      <h3 style="margin-top:22px">How the month is planned</h3>
      <p class="muted small">The family budgets ${naira(totalLimit)} of ${naira(monthTotals(MONTH).income)} income. Rent and school fees are fixed; groceries and transport are the two that move, so those are the ones watched weekly.</p>
    </section>
  </div>`;
}

// --- Savings goals ---------------------------------------------------

export function goalsView() {
  const goals = allGoals();
  const totalTarget = goals.reduce((s, g) => s + g.target, 0);
  const totalSaved = goals.reduce((s, g) => s + g.saved, 0);
  const cards = goals
    .map((g) => {
      const pct = Math.round((g.saved / g.target) * 100);
      const left = g.target - g.saved;
      return `<section class="card">
        <div class="goal-head"><strong>${escapeHtml(g.name)}</strong><span>${pct}%</span></div>
        <p class="goal-meta">${naira(g.saved)} of ${naira(g.target)} · ${left > 0 ? `${naira(left)} to go` : 'Reached!'}</p>
        <div class="progress"><span style="width:${Math.min(100, pct)}%"></span></div>
        <p class="sub" style="margin-top:10px">${escapeHtml(g.note)}</p>
        <form class="goal-actions" data-goal-form="${g.id}">
          <input type="number" name="amount" min="100" step="100" placeholder="Amount ₦" aria-label="Amount to add to ${escapeHtml(g.name)}" required>
          <button type="submit">Add money</button>
        </form>
      </section>`;
    })
    .join('');

  return `
  <div class="page-head">
    <h1>Savings goals</h1>
    <p>${naira(totalSaved)} saved toward ${naira(totalTarget)} of goals. Money added here is money the family has decided not to spend.</p>
  </div>
  <div class="grid grid-2">${cards}</div>`;
}

// --- Bills -----------------------------------------------------------

export function billsView() {
  const bills = allBills();
  const due = bills.filter((b) => !b.paid);
  const paid = bills.filter((b) => b.paid);
  const dueTotal = due.reduce((s, b) => s + b.amount, 0);

  const row = (b) => {
    const tag = b.paid
      ? '<span class="tag paid">Paid</span>'
      : (b.due < '2026-11-29' ? '<span class="tag overdue">Overdue</span>' : '<span class="tag due">Due</span>');
    return `<div class="bill-row">
      <div class="bill-main"><strong>${escapeHtml(b.name)}</strong><span>Due ${shortDate(b.due)} · ${b.cycle} · ${escapeHtml(b.note)}</span></div>
      ${tag}
      <span class="bill-amount">${naira(b.amount)}</span>
      <button class="small ${b.paid ? 'secondary' : ''}" data-action="toggle-bill" data-id="${b.id}">${b.paid ? 'Mark unpaid' : 'Mark paid'}</button>
    </div>`;
  };

  return `
  <div class="page-head">
    <h1>Bills &amp; recurring</h1>
    <p>${due.length} bills still to pay — ${naira(dueTotal)} in total. Marking one paid updates the dashboard's upcoming list at once.</p>
  </div>
  <div class="grid grid-2" style="align-items:start">
    <section class="card">
      <h2>Still to pay</h2>
      ${due.length ? due.map(row).join('') : '<p class="empty">Everything is paid. Nothing due.</p>'}
    </section>
    <section class="card">
      <h2>Paid this cycle</h2>
      ${paid.length ? paid.map(row).join('') : '<p class="empty">Nothing paid yet this cycle.</p>'}
    </section>
  </div>`;
}

// --- Reports ---------------------------------------------------------

export function reportsView() {
  const history = monthlyHistory();
  const byCat = spendingByCategory(MONTH);
  const totals = monthTotals(MONTH);
  const top = byCat[0];
  const best = [...history].sort((a, b) => (b.income - b.spending) - (a.income - a.spending))[0];
  const avgSpend = Math.round(history.reduce((s, m) => s + m.spending, 0) / history.length);
  const rate = totals.income > 0 ? Math.round((totals.saved / totals.income) * 100) : 0;

  const monthRows = [...history]
    .reverse()
    .map(
      (m) => `<tr>
        <td data-label="Month">${m.month} 2026</td>
        <td data-label="Income" class="num positive">${naira(m.income)}</td>
        <td data-label="Spending" class="num">${naira(m.spending)}</td>
        <td data-label="Left over" class="num ${m.income - m.spending >= 0 ? 'positive' : 'negative'}">${naira(m.income - m.spending)}</td>
      </tr>`,
    )
    .join('');

  return `
  <div class="page-head">
    <h1>Reports — six months of the household</h1>
    <p>Income has beaten spending every month since June. November's biggest cost is ${top ? top.category.toLowerCase() : '—'} at ${top ? naira(top.spent) : '—'}, and the family saved ${rate}% of its income.</p>
  </div>
  <div class="grid grid-2" style="align-items:start">
    <section class="card">
      <h2>Income vs spending</h2>
      <p class="sub">June to November 2026. ${best.month} was the best month, keeping ${naira(best.income - best.spending)}.</p>
      ${monthlyBars(history)}
    </section>
    <section class="card">
      <h2>November by category</h2>
      <p class="sub">Average monthly spending over the six months is ${naira(avgSpend)}.</p>
      ${categoryDonut(byCat)}
    </section>
  </div>
  <section class="card" style="margin-top:16px">
    <h2>Month by month</h2>
    <table class="responsive">
      <thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spending</th><th class="num">Left over</th></tr></thead>
      <tbody>${monthRows}</tbody>
    </table>
    <p class="muted small" style="margin-top:14px">Spending here leaves out money moved to savings, so "left over" is what stayed in the current account after the month's costs. November's figure is live: add a transaction and this page changes with it.</p>
  </section>`;
}
