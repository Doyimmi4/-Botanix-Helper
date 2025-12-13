const { EmbedBuilder } = require('discord.js');
const logger = require('../../utils/logger');
const cfg = require('../../config/config');
const store = require('../../utils/ticketStore');

module.exports = {
  customId: 'ticket:reopen',
  async execute(client, interaction) {
    const channel = interaction.channel;

    const isTicket = channel.topic && channel.topic.includes('uid:');
    if (!isTicket) return interaction.reply({ ephemeral: true, content: 'This is not a ticket channel.' });

    const openerId = channel.topic.match(/uid:(\d{17,20})/)[1];

    await channel.permissionOverwrites.edit(openerId, { SendMessages: true, ViewChannel: true }).catch(() => {});

    const g = store.getGuild(channel.guild.id);
    const meta = g[channel.id];
    meta.status = 'open';
    store.setGuild(channel.guild.id, g);

    const embed = new EmbedBuilder().setColor(cfg.tickets.embedColor).setDescription('🔁 Ticket reopened. Welcome back!');
    await interaction.reply({ embeds: [embed] });
    logger.info(`Ticket reopened | Channel: #${channel.name}`);
  }
};
