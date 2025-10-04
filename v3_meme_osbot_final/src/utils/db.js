// src/utils/db.js
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');
const crypto = require('crypto');

const DB_PATH = path.resolve(__dirname, '..', '..', 'data', 'app.db');
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new Database(DB_PATH);

// Create tables if missing
db.prepare(`CREATE TABLE IF NOT EXISTS twitter_users (
  state TEXT PRIMARY KEY,
  access_token TEXT,
  access_secret TEXT,
  screen_name TEXT,
  user_id TEXT,
  created_at INTEGER DEFAULT (strftime('%s','now'))
);`).run();

db.prepare(`CREATE TABLE IF NOT EXISTS oauth_requests (
  oauth_token TEXT PRIMARY KEY,
  oauth_token_secret TEXT,
  state TEXT,
  created_at INTEGER DEFAULT (strftime('%s','now'))
);`).run();

db.prepare(`CREATE TABLE IF NOT EXISTS schedules (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_state TEXT,
  payload TEXT,
  cron_expr TEXT,
  created_at INTEGER DEFAULT (strftime('%s','now'))
);`).run();

// oauth_refresh table for OAuth2 providers
db.prepare(`CREATE TABLE IF NOT EXISTS oauth_refresh (
  provider TEXT,
  state TEXT,
  refresh_token TEXT,
  expires_at INTEGER,
  PRIMARY KEY(provider, state)
);`).run();

// Simple AES-256-GCM encryption helpers using ENCRYPTION_KEY env var
const ENC_KEY = process.env.ENCRYPTION_KEY || null;
function encrypt(text) {
  if (!ENC_KEY) return text; // no encryption configured
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', Buffer.from(ENC_KEY, 'hex'), iv);
  const encrypted = Buffer.concat([cipher.update(String(text), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString('base64');
}
function decrypt(enc) {
  if (!ENC_KEY) return enc;
  try {
    const data = Buffer.from(enc, 'base64');
    const iv = data.slice(0,12);
    const tag = data.slice(12,28);
    const text = data.slice(28);
    const decipher = crypto.createDecipheriv('aes-256-gcm', Buffer.from(ENC_KEY, 'hex'), iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(text), decipher.final()]);
    return decrypted.toString('utf8');
  } catch(e){ return null; }
}

module.exports = {
  db,
  encrypt,
  decrypt
};
