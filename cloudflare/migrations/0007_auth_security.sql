-- Authentication hardening: hashed login identifiers for brute-force throttling.
-- Existing users, password hashes, salts and sessions are preserved.
CREATE TABLE IF NOT EXISTS auth_login_attempts (
  attempt_key TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_started_at INTEGER NOT NULL,
  locked_until INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_auth_login_attempts_updated
  ON auth_login_attempts(updated_at);

-- Remove the retired browser-side SHA-256 credential setting; authentication now uses users.password_hash.
DELETE FROM app_settings WHERE setting_key='auth';
