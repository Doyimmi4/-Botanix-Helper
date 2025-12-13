const { InteractionType, EmbedBuilder, InteractionResponse, MessageFlags } = require('discord.js');
const logger = require('../utils/logger');
const cfg = require('../config/config');

module.exports = {
  name: 'interactionCreate',
  async execute(client, interaction) {
    try {
      if (interaction.type === InteractionType.ApplicationCommand) {
        const cmd = client.commands.get(interaction.commandName);
        if (!cmd) return;
        await cmd.execute(client, interaction);
      } else if (interaction.isButton()) {
        const btn = client.buttons.get(interaction.customId);
        if (btn) await btn.execute(client, interaction);
      } else if (interaction.isStringSelectMenu()) {
        const menu = client.menus.get(interaction.customId);
        if (menu) await menu.execute(client, interaction);
      } else if (interaction.type === InteractionType.ModalSubmit) {
        const modal = client.modals.get(interaction.customId);
        if (modal) await modal.execute(client, interaction);
      }
    } catch (e) {
      logger.error(`Interaction error: ${e.stack || e}`);
      const embed = new EmbedBuilder().setColor(cfg.tickets.embedColor).setDescription('❌ Oops! Something went wrong. Please try again later.');
      const opts = { embeds: [embed], flags: MessageFlags.Ephemeral };
      if (interaction.deferred || interaction.replied) {
        await interaction.followUp(opts).catch(() => {});
      } else {
        await interaction.reply(opts).catch(() => {});
      }
    }
  }
};
