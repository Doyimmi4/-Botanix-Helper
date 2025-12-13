const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const logger = require('../../utils/logger');
const cfg = require('../../config/config');
const store = require('../../utils/ticketStore');
const { canClose } = require('../../utils/auth');

module.exports = {
  customId: 'ticket:close',
  async execute(client, interaction) {
    const channel = interaction.channel;
    const user = interaction.user;

    const isTicket = channel.topic && channel.topic.includes('uid:');
    if (!isTicket) return interaction.reply({ ephemeral: true, content: 'This is not a ticket channel.' });

    const g = store.getGuild(channel.guild.id);
    const meta = g[channel.id];

    const openerId = channel.topic.match(/uid:(\d{17,20})/)[1];
    if (!canClose(user.id, openerId)) {
      logger.warn('Unauthorized ticket close attempt');
      return interaction.reply({ ephemeral: true, content: 'Only support or the ticket opener can close this ticket.' });
    }

    meta.status = 'closed';
    meta.lastActivity = Date.now();
    store.setGuild(channel.guild.id, g);

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('ticket:reopen').setLabel('Reopen Ticket').setEmoji('🔁').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('ticket:transcript').setLabel('Generate Transcript').setEmoji('📄').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('ticket:delete').setLabel('Delete Ticket').setEmoji('🗑️').setStyle(ButtonStyle.Danger)
    );

    await channel.permissionOverwrites.edit(channel.guild.roles.everyone, { ViewChannel: false }).catch(() => {});
    await channel.permissionOverwrites.edit(openerId, { SendMessages: false }).catch(() => {});

    const embed = new EmbedBuilder().setColor(cfg.tickets.embedColor).setDescription('🔒 Ticket closed. You can reopen or delete it with the buttons below.');

    await interaction.reply({ embeds: [embed], components: [row] });
    logger.info(`Ticket closed | Channel: #${channel.name}`);
  }
};
