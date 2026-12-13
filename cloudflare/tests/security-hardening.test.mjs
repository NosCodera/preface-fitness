import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const main = fs.readFileSync(path.join(root, 'src/main.jsx'), 'utf8');
const worker = fs.readFileSync(path.join(root, 'cloudflare/worker/index.js'), 'utf8');
const compat = fs.readFileSync(path.join(root, 'src/cloudflare/compatClient.js'), 'utf8');
const migration = fs.readFileSync(path.join(root, 'cloudflare/migrations/0007_auth_security.sql'), 'utf8');

test('legacy browser-side SHA-256 password and default credentials are removed', () => {
  assert.doesNotMatch(main, /admin123|hashPassword\s*\(/);
  assert.doesNotMatch(main, /current\.auth\?\.passwordHash/);
});

test('account password change verifies current password and revokes other sessions', () => {
  assert.match(worker, /passwordHash\(currentPassword,stored\.password_salt\)!==stored\.password_hash/);
  assert.match(worker, /DELETE FROM sessions WHERE user_id=\? AND gym_id=\? AND token_hash<>\?/);
  assert.match(compat, /currentPassword:updates\.currentPassword/);
});

test('owner/staff login has temporary throttling and migration is additive', () => {
  assert.match(worker, /LOGIN_LIMIT = 10/);
  assert.match(worker, /LOGIN_LOCK_SECONDS = 15 \* 60/);
  assert.match(worker, /auth_login_attempts/);
  assert.match(migration, /CREATE TABLE IF NOT EXISTS auth_login_attempts/);
  assert.match(migration, /DELETE FROM app_settings WHERE setting_key='auth'/);
  assert.doesNotMatch(migration, /DROP TABLE|DROP COLUMN/);
});
