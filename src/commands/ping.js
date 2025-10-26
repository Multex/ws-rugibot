'use strict';

module.exports = {
  name: 'ping',
  aliases: ['p'],
  description: 'Replies with PONG! 🏓',
  usage: '!ping',
  async run(ctx) {
    await ctx.msg.reply('PONG! 🏓');
  },
};
