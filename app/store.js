// HomeLedger store — keeps the household's numbers on this device.
// First run seeds from data.js; after that, localStorage is the truth and
// every add, edit, delete or payment writes straight back to it.

import {
  SEED_TRANSACTIONS,
  SEED_BUDGETS,
  SEED_GOALS,
  SEED_BILLS,
  MONTHLY_HISTORY,
} from './data.js';

const KEY = 'homeledger-v1';

function seed() {
  return {
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    budgets: SEED_BUDGETS.map((b) => ({ ...b })),
    goals: SEED_GOALS.map((g) => ({ ...g })),
    bills: SEED_BILLS.map((b) => ({ ...b })),
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return seed();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions)) return seed();
    return parsed;
  } catch {
    return seed();
  }
}

let state = load();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked: the page still works for this visit.
  }
}

export function resetToSeed() {
  state = seed();
  save();
  return state;
}

export function allTransactions() {
  return [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function transactionsForMonth(monthKey) {
  return allTransactions().filter((t) => t.date.startsWith(monthKey));
}

export function addTransaction(tx) {
  const id = `t${Date.now().toString(36)}`;
  state.transactions.push({ id, ...tx });
  save();
  return id;
}

export function updateTransaction(id, patch) {
  const found = state.transactions.find((t) => t.id === id);
  if (!found) return false;
  Object.assign(found, patch);
  save();
  return true;
}

export function deleteTransaction(id) {
  const before = state.transactions.length;
  state.transactions = state.transactions.filter((t) => t.id !== id);
  if (state.transactions.length !== before) save();
  return state.transactions.length !== before;
}

export function allBudgets() {
  return state.budgets.map((b) => ({ ...b }));
}

export function setBudget(category, limit) {
  const found = state.budgets.find((b) => b.category === category);
  if (found) found.limit = limit;
  else state.budgets.push({ category, limit });
  save();
}

export function allGoals() {
  return state.goals.map((g) => ({ ...g }));
}

export function addToGoal(id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal || !(amount > 0)) return false;
  goal.saved += amount;
  save();
  return true;
}

export function allBills() {
  return [...state.bills].sort((a, b) => (a.due < b.due ? -1 : 1));
}

export function markBillPaid(id, paid) {
  const bill = state.bills.find((b) => b.id === id);
  if (!bill) return false;
  bill.paid = paid;
  save();
  return true;
}

export function monthlyHistory() {
  return MONTHLY_HISTORY.map((m) => ({ ...m }));
}

// --- figures for a month ---------------------------------------------

export function monthTotals(monthKey) {
  const txs = transactionsForMonth(monthKey);
  let income = 0;
  let spending = 0;
  for (const t of txs) {
    if (t.type === 'income') income += t.amount;
    else if (t.category !== 'Savings') spending += t.amount;
  }
  const saved = txs
    .filter((t) => t.category === 'Savings')
    .reduce((sum, t) => sum + t.amount, 0);
  return { income, spending, saved, balance: income - spending - saved, count: txs.length };
}

export function spendingByCategory(monthKey) {
  const totals = new Map();
  for (const t of transactionsForMonth(monthKey)) {
    if (t.type !== 'expense' || t.category === 'Savings') continue;
    totals.set(t.category, (totals.get(t.category) ?? 0) + t.amount);
  }
  return [...totals.entries()]
    .map(([category, spent]) => ({ category, spent }))
    .sort((a, b) => b.spent - a.spent);
}

export function budgetProgress(monthKey) {
  const spent = new Map(spendingByCategory(monthKey).map((r) => [r.category, r.spent]));
  return allBudgets().map((b) => {
    const used = spent.get(b.category) ?? 0;
    return {
      category: b.category,
      limit: b.limit,
      spent: used,
      left: b.limit - used,
      pct: b.limit > 0 ? Math.round((used / b.limit) * 100) : 0,
    };
  });
}

export function upcomingBills() {
  return allBills().filter((b) => !b.paid);
}

// --- formatting ------------------------------------------------------

export function naira(amount) {
  return '₦' + Math.round(amount).toLocaleString('en-NG');
}

export function shortDate(iso) {
  const [, month, day] = iso.split('-');
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${names[Number(month) - 1]} ${Number(day)}`;
}

export function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
