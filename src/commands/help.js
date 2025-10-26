'use strict';

module.exports = (registry) => ({
  name: 'help',
  description: 'List available commands',
  usage: '!help',
  async run(ctx) {
    // Deduplicate by primary command name
    const unique = new Map();
    for (const cmd of registry.values()) {
      if (!unique.has(cmd.name)) unique.set(cmd.name, cmd);
    }
    const lines = Array.from(unique.values())
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((c) => {
        const aliasStr = Array.isArray(c.aliases) && c.aliases.length
          ? `, ${c.aliases.map((a) => '!' + a).join(', ')}`
          : '';
        return `• !${c.name}${aliasStr} — ${c.description}`;
      });
    await ctx.msg.reply(['Available commands:', ...lines].join('\n'));
  },
});
