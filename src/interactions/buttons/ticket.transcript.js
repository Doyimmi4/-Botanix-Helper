const { asAttachment } = require('../../utils/transcript');
const { EmbedBuilder } = require('discord.js');
const cfg = require('../../config/config');
const logger = require('../../utils/logger');
const { isStaff } = require('../../utils/auth');

module.exports = {
  customId: 'ticket:transcript',
  async execute(client, interaction) {
    const channel = interaction.channel;
    const isTicket = channel.topic && channel.topic.includes('uid:');
    if (!isTicket) return interaction.reply({ ephemeral: true, content: 'This is not a ticket channel.' });

    if (!isStaff(interaction.member || interaction.user.id)) {
      return interaction.reply({ ephemeral: true, content: 'Only support can generate transcripts.' });
    }

    await interaction.deferReply({ ephemeral: true });
    try {
      const file = await asAttachment(channel);
      await interaction.editReply({ files: [file], embeds: [new EmbedBuilder().setColor(cfg.tickets.embedColor).setDescription('📄 Transcript generated.')] });
    } catch (e) {
      logger.error(`Transcript error: ${e.message}`);
      await interaction.editReply({ content: 'Transcript failed.' });
    }
  }
};
