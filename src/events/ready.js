const { ActivityType } = require('discord.js');
const logger = require('../utils/logger');
const pkg = require('../../package.json');
const cfg = require('../config/config');

module.exports = {
  name: 'clientReady',
  once: true,
  async execute(client) {
    try {
      await client.user.setPresence({
        activities: cfg.bot.presence.activities.map(a => ({ ...a, type: a.type ?? ActivityType.Listening })),
        status: cfg.bot.presence.status || 'online',
      });
    } catch (e) {
      logger.warn(`Failed to set presence: ${e.message}`);
    }

    const guilds = client.guilds.cache.size;
    const shards = client.ws.shards?.size || client.options.shardCount || 1;

    logger.banner({ shards, guilds, version: pkg.version, name: 'PASTEL TICKET BOT' });
    logger.info('Bot connected to Discord');
  }
};
