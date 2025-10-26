'use strict';

const { scheduleReminder, formatTime } = require('../services/reminders');

module.exports = {
  name: 'remindme',
  aliases: ['rm'],
  description: 'Schedule a reminder at HH:MM (24h).',
  usage: '!remindme 14:30 Take a break',
  async run(ctx) {
    const [timeStr, ...rest] = ctx.args || [];
    const text = (rest || []).join(' ').trim();

    if (!timeStr || !text) {
      await ctx.msg.reply(`Usage: ${this.usage}`);
      return;
    }

    const chatId = ctx.msg.from;
    const quotedId = ctx.msg?.id?._serialized;

    const res = await scheduleReminder({
      client: ctx.client,
      chatId,
      timeStr,
      text,
      quotedId,
    });

    if (!res.ok) {
      await ctx.msg.reply(res.error + `\nExample: ${this.usage}`);
      return;
    }

    await ctx.msg.reply(
      `✅ Reminder set for ${formatTime(res.when)} (local server time).\nID: ${res.id}`
    );
  },
};
