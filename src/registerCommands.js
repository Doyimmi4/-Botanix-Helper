require('dotenv').config();
const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');
const logger = require('./utils/logger');

async function main() {
  const commands = [];
  const cmdsPath = path.join(__dirname, 'commands');
  for (const file of fs.readdirSync(cmdsPath).filter(f => f.endsWith('.js'))) {
    const cmd = require(path.join(cmdsPath, file));
    if (cmd?.data?.toJSON) commands.push(cmd.data.toJSON());
  }

  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
  try {
    const route = process.env.GUILD_ID
      ? Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID)
      : Routes.applicationCommands(process.env.CLIENT_ID);

    await rest.put(route, { body: commands });
    logger.success(`Registered ${commands.length} command(s).`);
  } catch (e) {
    logger.error(`Register failed: ${e.message}`);
  }
}

main();
