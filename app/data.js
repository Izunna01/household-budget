// HomeLedger seed data — the Adeyemi household, Lagos, November 2026.
// Every figure here is the family's own: salary and side income, the rent,
// the weekly market runs, the school fees. The app copies this into
// localStorage on first run; after that the family's edits win.

export const HOUSEHOLD = {
  name: 'The Adeyemi household',
  place: 'Lagos',
  month: 'November 2026',
  monthKey: '2026-11',
  members: 'Tunde, Adaeze, Chiamaka (14) and Tobi (9)',
};

export const CATEGORIES = [
  'Housing',
  'Groceries',
  'Transport',
  'Utilities',
  'School',
  'Health',
  'Eating out',
  'Entertainment',
  'Clothing',
  'Phone & data',
  'Giving',
  'Savings',
  'Other',
];

// Monthly budget per category, in naira.
export const SEED_BUDGETS = [
  { category: 'Housing', limit: 180000 },
  { category: 'Groceries', limit: 200000 },
  { category: 'Transport', limit: 120000 },
  { category: 'Utilities', limit: 90000 },
  { category: 'School', limit: 150000 },
  { category: 'Health', limit: 60000 },
  { category: 'Eating out', limit: 30000 },
  { category: 'Entertainment', limit: 25000 },
  { category: 'Clothing', limit: 30000 },
  { category: 'Phone & data', limit: 25000 },
  { category: 'Giving', limit: 20000 },
  { category: 'Other', limit: 15000 },
];

export const SEED_TRANSACTIONS = [
  // Income
  { id: 't01', date: '2026-11-01', description: 'Tunde — monthly salary', category: 'Income', type: 'income', amount: 850000 },
  { id: 't02', date: '2026-11-12', description: 'Adaeze — freelance design work', category: 'Income', type: 'income', amount: 120000 },
  { id: 't03', date: '2026-11-20', description: 'Savings account interest', category: 'Income', type: 'income', amount: 8400 },
  // Housing
  { id: 't04', date: '2026-11-01', description: 'Monthly rent — 3-bed flat, Surulere', category: 'Housing', type: 'expense', amount: 180000 },
  // Groceries
  { id: 't05', date: '2026-11-03', description: 'Shoprite — weekly shop', category: 'Groceries', type: 'expense', amount: 48500 },
  { id: 't06', date: '2026-11-09', description: 'Mile 12 market run', category: 'Groceries', type: 'expense', amount: 32000 },
  { id: 't07', date: '2026-11-17', description: 'Shoprite — weekly shop', category: 'Groceries', type: 'expense', amount: 51200 },
  { id: 't08', date: '2026-11-24', description: 'Mile 12 market run', category: 'Groceries', type: 'expense', amount: 28750 },
  // Transport
  { id: 't09', date: '2026-11-02', description: 'Fuel — Total filling station', category: 'Transport', type: 'expense', amount: 25000 },
  { id: 't10', date: '2026-11-06', description: 'Danfo and bus fares', category: 'Transport', type: 'expense', amount: 9800 },
  { id: 't11', date: '2026-11-11', description: 'Fuel — Total filling station', category: 'Transport', type: 'expense', amount: 22500 },
  { id: 't12', date: '2026-11-15', description: 'Car service — oil and brakes', category: 'Transport', type: 'expense', amount: 38000 },
  { id: 't13', date: '2026-11-20', description: 'Fuel — Total filling station', category: 'Transport', type: 'expense', amount: 24000 },
  // Utilities
  { id: 't14', date: '2026-11-04', description: 'Fibre internet — monthly', category: 'Utilities', type: 'expense', amount: 25000 },
  { id: 't15', date: '2026-11-05', description: 'PHCN electricity bill', category: 'Utilities', type: 'expense', amount: 28500 },
  { id: 't16', date: '2026-11-07', description: 'Water — monthly supply', category: 'Utilities', type: 'expense', amount: 12000 },
  { id: 't17', date: '2026-11-08', description: 'DStv subscription', category: 'Utilities', type: 'expense', amount: 21000 },
  // School
  { id: 't18', date: '2026-11-10', description: 'Chiamaka — school fees, first term', category: 'School', type: 'expense', amount: 150000 },
  // Health
  { id: 't19', date: '2026-11-13', description: 'Pharmacy — malaria drugs and vitamins', category: 'Health', type: 'expense', amount: 18200 },
  { id: 't20', date: '2026-11-19', description: 'Clinic visit — Tobi check-up', category: 'Health', type: 'expense', amount: 26500 },
  // Eating out
  { id: 't21', date: '2026-11-14', description: 'Restaurant — family dinner', category: 'Eating out', type: 'expense', amount: 14500 },
  { id: 't22', date: '2026-11-22', description: 'Pizza night', category: 'Eating out', type: 'expense', amount: 9800 },
  // Entertainment
  { id: 't23', date: '2026-11-03', description: 'Streaming subscription', category: 'Entertainment', type: 'expense', amount: 7500 },
  { id: 't24', date: '2026-11-16', description: 'Cinema — family outing', category: 'Entertainment', type: 'expense', amount: 12000 },
  // Clothing
  { id: 't25', date: '2026-11-21', description: 'School shoes for the children', category: 'Clothing', type: 'expense', amount: 22000 },
  // Phone & data
  { id: 't26', date: '2026-11-06', description: 'Airtime and data — Tunde', category: 'Phone & data', type: 'expense', amount: 10000 },
  { id: 't27', date: '2026-11-23', description: 'Airtime and data — Adaeze', category: 'Phone & data', type: 'expense', amount: 10000 },
  // Giving
  { id: 't28', date: '2026-11-09', description: 'Church offering and community levy', category: 'Giving', type: 'expense', amount: 15000 },
  // Savings (money moved to a goal, not spent)
  { id: 't29', date: '2026-11-02', description: 'Moved to emergency fund', category: 'Savings', type: 'expense', amount: 100000 },
];

// Savings goals, in naira.
export const SEED_GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 1500000, saved: 920000, note: 'Six months of rent and food, for a bad month.' },
  { id: 'g2', name: 'Family car — replacement', target: 3500000, saved: 1150000, note: 'The Corolla is 11 years old. A newer used car, cash.' },
  { id: 'g3', name: "Chiamaka's university fund", target: 2000000, saved: 640000, note: 'Started when she turned 12. Four years to go.' },
  { id: 'g4', name: 'December / Christmas fund', target: 300000, saved: 265000, note: 'Food, travel to the village, gifts for the children.' },
];

// Bills and recurring payments. `paid` is this cycle's state.
export const SEED_BILLS = [
  { id: 'b1', name: 'Rent — 3-bed flat, Surulere', amount: 180000, due: '2026-12-01', cycle: 'Monthly', paid: false, note: 'Paid on the 1st, every month.' },
  { id: 'b2', name: 'Fibre internet', amount: 25000, due: '2026-12-04', cycle: 'Monthly', paid: false, note: 'Auto-debit, but check it went through.' },
  { id: 'b3', name: 'DStv subscription', amount: 21000, due: '2026-12-08', cycle: 'Monthly', paid: false, note: 'Compact bouquet.' },
  { id: 'b4', name: 'Water supply', amount: 12000, due: '2026-12-07', cycle: 'Monthly', paid: false, note: 'Tanker delivery, first week of the month.' },
  { id: 'b5', name: 'Streaming subscription', amount: 7500, due: '2026-12-03', cycle: 'Monthly', paid: false, note: 'Family plan.' },
  { id: 'b6', name: 'Generator fuel', amount: 30000, due: '2026-12-02', cycle: 'Monthly', paid: false, note: 'Roughly 60 litres a month.' },
  { id: 'b7', name: "Chiamaka — school fees, second instalment", amount: 75000, due: '2026-12-10', cycle: 'Termly', paid: false, note: 'Second half of the term fee.' },
  { id: 'b8', name: 'PHCN electricity bill', amount: 28500, due: '2026-11-28', cycle: 'Monthly', paid: true, note: 'Paid on the 28th.' },
  { id: 'b9', name: 'Tobi — school fees, first term', amount: 95000, due: '2026-11-15', cycle: 'Termly', paid: true, note: 'Paid in full on the 15th.' },
];

// Income vs spending for the last six months, for the Reports chart.
export const MONTHLY_HISTORY = [
  { month: 'Jun', income: 920000, spending: 845000 },
  { month: 'Jul', income: 935000, spending: 872000 },
  { month: 'Aug', income: 978400, spending: 905000 },
  { month: 'Sep', income: 960000, spending: 888000 },
  { month: 'Oct', income: 978400, spending: 912500 },
  { month: 'Nov', income: 978400, spending: 841750 },
];
