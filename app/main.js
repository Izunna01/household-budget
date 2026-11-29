// HomeLedger main — hash routing and the controls. The pages are rendered
// by views.js; this file decides which page shows and makes every button
// and form on it do what it says.

import {
  dashboardView,
  transactionsView,
  budgetsView,
  goalsView,
  billsView,
  reportsView,
} from './views.js';
import {
  addTransaction,
  updateTransaction,
  deleteTransaction,
  setBudget,
  addToGoal,
  markBillPaid,
  allTransactions,
} from './store.js';

const view = document.getElementById('view');

// The transactions page keeps its filters while you work on it.
const txFilter = { search: '', category: '', month: '2026-11' };
let editId = null;

const PAGES = {
  dashboard: () => dashboardView(),
  transactions: () => {
    const editTx = editId ? allTransactions().find((t) => t.id === editId) ?? null : null;
    return transactionsView(txFilter, editTx);
  },
  budgets: () => budgetsView(),
  goals: () => goalsView(),
  bills: () => billsView(),
  reports: () => reportsView(),
};

function currentPage() {
  const hash = location.hash.replace(/^#\/?/, '').split('?')[0];
  return PAGES[hash] ? hash : 'dashboard';
}

function render() {
  const page = currentPage();
  view.innerHTML = PAGES[page]();
  for (const link of document.querySelectorAll('[data-nav]')) {
    link.classList.toggle('active', link.dataset.nav === page);
  }
  document.title = `HomeLedger — ${page[0].toUpperCase()}${page.slice(1)} · Adeyemi household budget`;
}

// --- forms -----------------------------------------------------------

function readForm(form) {
  const data = {};
  for (const [key, value] of new FormData(form).entries()) data[key] = value;
  return data;
}

function handleTxForm(form) {
  const data = readForm(form);
  const tx = {
    date: data.date,
    description: data.description.trim(),
    category: data.category,
    type: data.type,
    amount: Math.round(Number(data.amount)),
  };
  if (!tx.description || !(tx.amount > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(tx.date)) return;
  if (data.id) updateTransaction(data.id, tx);
  else addTransaction(tx);
  txFilter.month = tx.date.slice(0, 7);
  editId = null;
  render();
}

function handleBudgetForm(form) {
  const data = readForm(form);
  const limit = Math.round(Number(data.limit));
  if (data.category && limit >= 0) setBudget(data.category, limit);
  render();
}

function handleGoalForm(form, goalId) {
  const data = readForm(form);
  const amount = Math.round(Number(data.amount));
  if (amount > 0) addToGoal(goalId, amount);
  render();
}

// --- clicks ----------------------------------------------------------

view.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const { action, id } = button.dataset;

  if (action === 'delete-tx') {
    const tx = allTransactions().find((t) => t.id === id);
    if (tx && confirm(`Delete "${tx.description}" (${tx.amount.toLocaleString('en-NG')} naira)?`)) {
      deleteTransaction(id);
      if (editId === id) editId = null;
      render();
    }
  } else if (action === 'edit-tx') {
    editId = id;
    render();
    const form = document.getElementById('tx-form');
    if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else if (action === 'cancel-edit') {
    editId = null;
    render();
  } else if (action === 'toggle-bill') {
    const nowPaid = button.textContent.trim() === 'Mark paid';
    markBillPaid(id, nowPaid);
    render();
  }
});

view.addEventListener('submit', (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  event.preventDefault();
  if (form.id === 'tx-form') handleTxForm(form);
  else if (form.id === 'budget-form') handleBudgetForm(form);
  else if (form.id === 'tx-filter') {
    const data = readForm(form);
    txFilter.search = (data.search ?? '').trim();
    txFilter.category = data.category ?? '';
    txFilter.month = data.month ?? '';
    render();
  } else if (form.dataset.goalForm) {
    handleGoalForm(form, form.dataset.goalForm);
  }
});

window.addEventListener('hashchange', () => {
  editId = null;
  render();
});

render();
