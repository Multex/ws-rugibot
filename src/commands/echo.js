'use strict';

module.exports = {
  name: 'echo',
  description: 'Echoes the provided text',
  usage: '!echo <text>',
  async run(ctx) {
    const text = (ctx.args || []).join(' ').trim();
    if (!text) {
      await ctx.msg.reply(`Usage: ${this.usage}`);
      return;
    }
    await ctx.msg.reply(text);
  },
};

