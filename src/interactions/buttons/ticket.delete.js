const { EmbedBuilder } = require('discord.js');
const logger = require('../../utils/logger');
const cfg = require('../../config/config');
const store = require('../../utils/ticketStore');
const { saveTranscript } = require('../../utils/transcript');
const { isStaff } = require('../../utils/auth');

module.exports = {
  customId: 'ticket:delete',
  async execute(client, interaction) {
    const channel = interaction.channel;

    const isTicket = channel.topic && channel.topic.includes('uid:');
    if (!isTicket) return interaction.reply({ ephemeral: true, content: 'This is not a ticket channel.' });

    const g = store.getGuild(channel.guild.id);
    const meta = g[channel.id];
    const openerId = channel.topic.match(/uid:(\d{17,20})/)[1];

    const isAuthorized = isStaff(interaction.member || interaction.user.id) || (meta.status === 'closed' && interaction.user.id === openerId);
    if (!isAuthorized) {
      logger.warn(`Unauthorized ticket delete attempt by ${interaction.user.id}`);
      return interaction.reply({ ephemeral: true, content: 'Only support can delete tickets, or the ticket opener can delete after it is closed.' });
    }

    // ensure meta is present for cleanup after delay
    store.setGuild(channel.guild.id, g);

    if (cfg.tickets.autoTranscriptOnClose) {
      try { await saveTranscript(channel); } catch (e) { logger.error(`Transcript failed: ${e.message}`); }
    }

    await interaction.reply({ embeds: [new EmbedBuilder().setColor(cfg.tickets.embedColor).setDescription('🗑️ Ticket will be deleted in 5 seconds...')] });
    setTimeout(() => {
      const g2 = store.getGuild(channel.guild.id);
      delete g2[channel.id];
      store.setGuild(channel.guild.id, g2);
      channel.delete('Ticket deleted').catch(e => logger.error(`Delete fail: ${e.message}`));
    }, 5000);

    logger.info(`Ticket deleted | Channel: #${channel.name}`);
  }
};
