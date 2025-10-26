'use strict';

const { registry, parseCommand } = require('../commands');

function createMessageHandler(client, options = {}) {
  const acceptSinceMs = Number(options.acceptSinceMs || 0);
  const maxSkewMs = Number(options.maxSkewMs || 120000); // 2 minutes

  return async function handleMessage(msg) {
    const text = (msg.body || '').trim();

    // Drop stale messages that arrived while the bot was offline
    if (typeof msg.timestamp === 'number' && acceptSinceMs) {
      const msgMs = Number(msg.timestamp) * 1000; // seconds -> ms
      if (msgMs + maxSkewMs < acceptSinceMs) {
        // too old relative to process start; ignore
        return;
      }
    }

    const parsed = parseCommand(text);
    if (!parsed) return; // ignore non-command messages

    const cmd = registry.get(parsed.cmd);
    if (!cmd) {
      await msg.reply(`Unknown command: !${parsed.cmd}. Try !help`);
      return;
    }

    try {
      const t0 = Date.now();
      const chatId = msg.from;
      const senderId = msg.author || msg.from;
      console.log(
        `[cmd] ${new Date(t0).toISOString()} | ${cmd.name} ${JSON.stringify(parsed.args)} | chat=${chatId} sender=${senderId}`
      );
      await cmd.run({ client, msg, args: parsed.args });
      const dt = Date.now() - t0;
      console.log(`[cmd:ok] ${cmd.name} (${dt}ms)`);
    } catch (err) {
      console.error('Command error:', err);
      await msg.reply('Something went wrong while running that command.');
    }
  };
}

module.exports = { createMessageHandler };
