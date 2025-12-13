require('dotenv').config();
const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const logger = require('./utils/logger');
const { loadEvents, loadCommands, loadButtons, loadMenus, loadModals } = require('./handlers/loader');
const config = require('./config/config');
const i18n = require('./utils/i18n');

logger.setDebug(!!config.bot.debug);

i18n.load(require('path').join(__dirname, 'locales'), config.i18n.defaultLocale);

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.MessageContent,
  ],
  partials: [Partials.Channel, Partials.Message, Partials.GuildMember],
  shards: 'auto',
});

client.commands = new Collection();
client.buttons = new Collection();
client.menus = new Collection();
client.modals = new Collection();
client.localeForGuild = new Map();

process.on('unhandledRejection', (reason) => logger.error(`Unhandled Rejection: ${reason}`));
process.on('uncaughtException', (err) => logger.error(`Uncaught Exception: ${err.stack || err}`));

async function start() {
  loadEvents(client);
  loadCommands(client);
  loadButtons(client);
  loadMenus(client);
  loadModals(client);

  await client.login(process.env.DISCORD_TOKEN);
}

['SIGINT', 'SIGTERM'].forEach(sig => {
  process.on(sig, async () => {
    logger.warn(`Received ${sig}. Cleaning up...`);
    try {
      await client.destroy();
      logger.success('Client destroyed gracefully.');
    } catch (e) {
      logger.error(`Shutdown error: ${e.message}`);
    } finally {
      process.exit(0);
    }
  });
});

start();
