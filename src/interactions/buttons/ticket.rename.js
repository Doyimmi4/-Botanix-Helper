const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');
const { isStaff } = require('../../utils/auth');

module.exports = {
  customId: 'ticket:rename',
  async execute(client, interaction) {
    const channel = interaction.channel;
    const isTicket = channel.topic && channel.topic.includes('uid:');
    if (!isTicket) return interaction.reply({ ephemeral: true, content: 'This is not a ticket channel.' });

    if (!isStaff(interaction.member || interaction.user.id)) {
      return interaction.reply({ ephemeral: true, content: 'Only support can rename tickets.' });
    }

    const modal = new ModalBuilder()
      .setCustomId('ticket:renameModal')
      .setTitle('Rename Ticket');

    const input = new TextInputBuilder()
      .setCustomId('name')
      .setLabel('Custom name (a-z, 3-24 chars)')
      .setRequired(true)
      .setStyle(TextInputStyle.Short)
      .setMaxLength(24)
      .setMinLength(3);

    modal.addComponents(new ActionRowBuilder().addComponents(input));
    await interaction.showModal(modal);
  }
};
