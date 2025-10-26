'use strict';

// Simple registry with alias support
const registry = new Map();

function register(cmd) {
  registry.set(cmd.name, cmd);
  if (Array.isArray(cmd.aliases)) {
    for (const alias of cmd.aliases) {
      registry.set(alias, cmd);
    }
  }
}

// Register commands here
const ping = require('./ping');
register(ping);

const echo = require('./echo');
register(echo);

const remindme = require('./remindme');
register(remindme);

const cancel = require('./cancel');
register(cancel);

const reminders = require('./reminders');
register(reminders);

const makeHelp = require('./help');
const help = makeHelp(registry);
register(help);

function parseCommand(text) {
  if (!text) return null;
  if (!text.startsWith('!')) return null;
  const [cmd, ...args] = text.slice(1).trim().split(/\s+/);
  return { cmd: cmd.toLowerCase(), args };
}

module.exports = {
  registry,
  parseCommand,
};
