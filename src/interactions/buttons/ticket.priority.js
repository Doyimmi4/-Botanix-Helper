const { StringSelectMenuBuilder, ActionRowBuilder, EmbedBuilder } = require('discord.js');
const cfg = require('../../config/config');
const store = require('../../utils/ticketStore');
const { isStaff } = require('../../utils/auth');

module.exports = {
  customId: 'ticket:priority',
  async execute(client, interaction) {
    const channel = interaction.channel;
    const isTicket = channel.topic && channel.topic.includes('uid:');
    if (!isTicket) return interaction.reply({ ephemeral: true, content: 'This is not a ticket channel.' });

    if (!isStaff(interaction.member || interaction.user.id)) {
      return interaction.reply({ ephemeral: true, content: 'Only support can set priority.' });
    }

    const menu = new StringSelectMenuBuilder()
      .setCustomId('ticket:setPriority')
      .setPlaceholder('Select priority')
      .addOptions(cfg.priorities.map(p => ({ label: `${p.emoji} ${p.label}`, value: p.id })));

    await interaction.reply({ ephemeral: true, components: [new ActionRowBuilder().addComponents(menu)] });
  }
};
