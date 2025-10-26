'use strict';

const db = require('../db');

// Runtime state: id -> { timeout, chatId, when, text }
const active = new Map();
let initialized = false;

function nextOccurrenceTodayOrTomorrow(time) {
  const now = new Date();
  const target = new Date(now);
  target.setHours(time.h, time.m, time.s ?? 0, 0);
  if (target <= now) target.setDate(target.getDate() + 1); // tomorrow
  return target;
}

function parseTimeString(str) {
  const m = /^\s*(\d{1,2}):(\d{2})(?::(\d{2}))?\s*$/.exec(str || '');
  if (!m) return null;
  const h = Number(m[1]);
  const mm = Number(m[2]);
  const ss = m[3] !== undefined ? Number(m[3]) : 0;
  if (h < 0 || h > 23) return null;
  if (mm < 0 || mm > 59) return null;
  if (ss < 0 || ss > 59) return null;
  return { h, m: mm, s: ss };
}

function formatTime(d) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

async function scheduleReminder({ client, chatId, timeStr, text, mentionId, quotedId }) {
  const time = parseTimeString(timeStr);
  if (!time) {
    return { ok: false, error: 'Invalid time. Use HH:MM (24h).' };
  }
  const when = nextOccurrenceTodayOrTomorrow(time);
  const whenTs = when.getTime();
  const insertedId = await db.addReminder({ chatId, whenTs, text, mentionId, quotedId });
  const id = String(insertedId);
  _scheduleTimeout({ client, id, chatId, when, text, mentionId, quotedId });
  return { ok: true, id, when };
}

function _scheduleTimeout({ client, id, chatId, when, text, mentionId, quotedId }) {
  const delay = Math.max(0, when.getTime() - Date.now());
  const timeout = setTimeout(async () => {
    try {
      const opts = quotedId ? { quotedMessageId: quotedId } : {};
      await client.sendMessage(chatId, `⏰ ${text}`, opts);
    } catch (e) {
      console.error('Reminder send failed:', e);
    } finally {
      try { await db.removeReminder(Number(id)); } catch (e) {
        console.error('Failed to remove reminder after send:', e);
      }
      active.delete(String(id));
    }
  }, delay);
  active.set(String(id), { timeout, chatId, when, text });
}

async function cancelReminder(id, chatId) {
  const deleted = await db.removeReminderInChat(Number(id), chatId);
  if (!deleted) return { ok: false, error: 'Reminder not found.' };
  const r = active.get(String(id));
  if (r) {
    clearTimeout(r.timeout);
    active.delete(String(id));
  }
  return { ok: true };
}

async function listReminders(chatId) {
  const rows = await db.listRemindersByChat(chatId);
  return rows.map((r) => ({ id: String(r.id), when: new Date(Number(r.when_ts)), text: r.text, chatId: r.chat_id }));
}

async function init(client) {
  if (initialized) return; // idempotent
  initialized = true;

  const rows = await db.listAllReminders();
  const now = Date.now();
  for (const r of rows) {
    const when = new Date(Number(r.when_ts));
    if (Number(r.when_ts) <= now) {
      try {
        const opts = r.quoted_id ? { quotedMessageId: r.quoted_id } : {};
        await client.sendMessage(r.chat_id, `⏰ ${r.text}`, opts);
      } catch (e) {
        console.error('Reminder send failed (catch-up):', e);
      } finally {
        await db.removeReminder(r.id);
      }
    } else {
      const idStr = String(r.id);
      if (active.has(idStr)) continue; // already scheduled
      _scheduleTimeout({ client, id: idStr, chatId: r.chat_id, when, text: r.text, mentionId: r.mention_id, quotedId: r.quoted_id });
    }
  }
}

function cancelAll() {
  for (const [id, r] of active) {
    clearTimeout(r.timeout);
    active.delete(id);
  }
}

module.exports = {
  init,
  scheduleReminder,
  cancelReminder,
  listReminders,
  cancelAll,
  parseTimeString,
  formatTime,
};
