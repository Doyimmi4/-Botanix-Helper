const { EmbedBuilder } = require('discord.js');
const logger = require('../../utils/logger');
const cfg = require('../../config/config');
const store = require('../../utils/ticketStore');
const { saveTranscript } = require('../../utils/transcript');

module.exports = {
  customId: 'ticket:delete',
  async execute(client, interaction) {
    const channel = interaction.channel;

    const isTicket = channel.topic && channel.topic.includes('uid:');
    if (!isTicket) return interaction.reply({ ephemeral: true, content: 'This is not a ticket channel.' });

    const isStaff = cfg.tickets.categories.some(c => c.staffRoleId && interaction.member.roles.cache.has(c.staffRoleId));
    if (!isStaff) {
      logger.warn('Unauthorized ticket delete attempt');
      return interaction.reply({ ephemeral: true, content: 'Only staff can delete tickets.' });
    }

    if (cfg.tickets.autoTranscriptOnClose) {
      try { await saveTranscript(channel); } catch (e) { logger.error(`Transcript failed: ${e.message}`); }
    }

    await interaction.reply({ embeds: [new EmbedBuilder().setColor(cfg.tickets.embedColor).setDescription('🗑️ Ticket will be deleted in 5 seconds...')] });
    setTimeout(() => {
      const g = store.getGuild(channel.guild.id);
      delete g[channel.id];
      store.setGuild(channel.guild.id, g);
      channel.delete('Ticket deleted by staff').catch(e => logger.error(`Delete fail: ${e.message}`));
    }, 5000);

    logger.info(`Ticket deleted | Channel: #${channel.name}`);
  }
};
