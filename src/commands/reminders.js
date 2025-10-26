'use strict';

const { listReminders, formatTime } = require('../services/reminders');

module.exports = {
  name: 'reminders',
  description: 'List upcoming reminders for this chat',
  usage: '!reminders',
  async run(ctx) {
    const list = await listReminders(ctx.msg.from);
    if (!list.length) {
      await ctx.msg.reply('No reminders scheduled.');
      return;
    }
    const lines = list.map((r) => `• [${r.id}] ${formatTime(r.when)} — ${r.text}`);
    await ctx.msg.reply(['Upcoming reminders:', ...lines].join('\n'));
  },
};
