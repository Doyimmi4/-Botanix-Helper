const { EmbedBuilder } = require('discord.js');
const logger = require('../../utils/logger');
const cfg = require('../../config/config');
const store = require('../../utils/ticketStore');
const { isStaff } = require('../../utils/auth');

module.exports = {
  customId: 'ticket:claim',
  async execute(client, interaction) {
    const channel = interaction.channel;

    const isTicket = channel.topic && channel.topic.includes('uid:');
    if (!isTicket) return interaction.reply({ ephemeral: true, content: 'This is not a ticket channel.' });

    const g = store.getGuild(channel.guild.id);
    const meta = g[channel.id];

    if (!isStaff(interaction.member || interaction.user.id)) {
      return interaction.reply({ ephemeral: true, content: 'Only support can claim/unclaim.' });
    }

    if (meta.claimedBy && meta.claimedBy === interaction.user.id) {
      meta.claimedBy = null;
      await interaction.reply({ embeds: [new EmbedBuilder().setColor(cfg.tickets.embedColor).setDescription('📌 Ticket unclaimed.')] });
      logger.success(`Ticket unclaimed | Channel: #${channel.name} | Staff: ${interaction.user.tag}`);
    } else {
      meta.claimedBy = interaction.user.id;
      await interaction.reply({ embeds: [new EmbedBuilder().setColor(cfg.tickets.embedColor).setDescription(`📌 Ticket claimed by ${interaction.user}.`)] });
      logger.success(`Ticket claimed | Channel: #${channel.name} | Staff: ${interaction.user.tag}`);
    }
    meta.lastActivity = Date.now();
    store.setGuild(channel.guild.id, g);
    store.setGuild(channel.guild.id, g);
  }
};
