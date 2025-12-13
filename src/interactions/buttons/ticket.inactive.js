const { EmbedBuilder } = require('discord.js');
const cfg = require('../../config/config');
const store = require('../../utils/ticketStore');
const { isStaff } = require('../../utils/auth');

module.exports = {
  customId: 'ticket:inactive',
  async execute(client, interaction) {
    const channel = interaction.channel;
    const isTicket = channel.topic && channel.topic.includes('uid:');
    if (!isTicket) return interaction.reply({ ephemeral: true, content: 'This is not a ticket channel.' });

    if (!isStaff(interaction.member || interaction.user.id)) {
      return interaction.reply({ ephemeral: true, content: 'Only support can mark inactivity.' });
    }

    const g = store.getGuild(channel.guild.id);
    const meta = g[channel.id];
    meta.status = 'inactive';
    meta.lastActivity = Date.now();
    store.setGuild(channel.guild.id, g);

    await interaction.reply({ embeds: [new EmbedBuilder().setColor(cfg.tickets.embedColor).setDescription('⏰ Marked as inactive.')] });
  }
};
