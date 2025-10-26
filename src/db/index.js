'use strict';

const fs = require('node:fs');
const path = require('node:path');

const dataDir = path.join(__dirname, '..', '..', 'data');
fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, 'bot.db');

// sql.js (WASM) only — no native bindings
let SQL; // module
let db; // sql.js Database instance

const initPromise = (async () => {
  let initSqlJs;
  try {
    initSqlJs = require('sql.js');
  } catch (e) {
    throw new Error('sql.js is not installed. Run: pnpm add sql.js');
  }
  SQL = await initSqlJs({
    locateFile: () => require.resolve('sql.js/dist/sql-wasm.wasm'),
  });
  let fileBuffer;
  try {
    fileBuffer = fs.readFileSync(dbPath);
  } catch {
    fileBuffer = null;
  }
  db = new SQL.Database(fileBuffer ? new Uint8Array(fileBuffer) : undefined);
  db.run(`CREATE TABLE IF NOT EXISTS reminders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    chat_id TEXT NOT NULL,
    when_ts INTEGER NOT NULL,
    text TEXT NOT NULL,
    mention_id TEXT,
    quoted_id TEXT,
    created_at INTEGER NOT NULL
  )`);
  // Migration for existing DBs without quoted_id
  try { db.run('ALTER TABLE reminders ADD COLUMN quoted_id TEXT'); } catch (_) {}
})();

function persist() {
  const data = db.export();
  fs.writeFileSync(dbPath, Buffer.from(data));
}

async function addReminder({ chatId, whenTs, text, mentionId, quotedId }) {
  await initPromise;
  const createdAt = Date.now();
  const stmt = db.prepare('INSERT INTO reminders (chat_id, when_ts, text, mention_id, quoted_id, created_at) VALUES (?, ?, ?, ?, ?, ?)');
  stmt.run([chatId, whenTs, text, mentionId || null, quotedId || null, createdAt]);
  stmt.free();
  const res = db.exec('SELECT last_insert_rowid() as id');
  persist();
  return res && res[0] && res[0].values && res[0].values[0] ? res[0].values[0][0] : 0;
}

async function removeReminder(id) {
  await initPromise;
  const stmt = db.prepare('DELETE FROM reminders WHERE id = ?');
  stmt.run([id]);
  stmt.free();
  persist();
}

async function removeReminderInChat(id, chatId) {
  await initPromise;
  const stmt = db.prepare('DELETE FROM reminders WHERE id = ? AND chat_id = ?');
  stmt.run([id, chatId]);
  const changes = db.exec('SELECT changes() as c');
  stmt.free();
  persist();
  return changes && changes[0] && changes[0].values && changes[0].values[0] ? changes[0].values[0][0] > 0 : false;
}

async function listRemindersByChat(chatId) {
  await initPromise;
  const stmt = db.prepare('SELECT id, chat_id, when_ts, text, mention_id, quoted_id FROM reminders WHERE chat_id = ? ORDER BY when_ts ASC');
  stmt.bind([chatId]);
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

async function listAllReminders() {
  await initPromise;
  const stmt = db.prepare('SELECT id, chat_id, when_ts, text, mention_id, quoted_id FROM reminders ORDER BY when_ts ASC');
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

async function getReminder(id) {
  await initPromise;
  const stmt = db.prepare('SELECT id, chat_id, when_ts, text, mention_id, quoted_id FROM reminders WHERE id = ?');
  stmt.bind([id]);
  const row = stmt.step() ? stmt.getAsObject() : undefined;
  stmt.free();
  return row;
}

module.exports = {
  addReminder,
  removeReminder,
  removeReminderInChat,
  listRemindersByChat,
  listAllReminders,
  getReminder,
};
