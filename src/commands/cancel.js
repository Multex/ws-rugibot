'use strict';

const { cancelReminder } = require('../services/reminders');

module.exports = {
  name: 'cancel',
  description: 'Cancel a scheduled reminder by ID',
  usage: '!cancel <id>',
  async run(ctx) {
    const id = (ctx.args || [])[0];
    if (!id) {
      await ctx.msg.reply(`Usage: ${this.usage}`);
      return;
    }
    const res = await cancelReminder(id, ctx.msg.from);
    if (!res.ok) {
      await ctx.msg.reply(res.error);
      return;
    }
    await ctx.msg.reply(`✅ Canceled reminder ${id}.`);
  },
};
