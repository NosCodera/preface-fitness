-- Preface Fitness: Expense Manager table (run once against the production D1 database)
CREATE TABLE IF NOT EXISTS expense_records (
  id TEXT PRIMARY KEY NOT NULL,
  gym_id TEXT NOT NULL,
  expense_date TEXT NOT NULL,
  category TEXT NOT NULL,
  amount REAL NOT NULL DEFAULT 0,
  payment_mode TEXT NOT NULL DEFAULT 'Cash',
  recipient_name TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_expense_records_gym_date
  ON expense_records (gym_id, expense_date DESC);
