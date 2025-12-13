const { EmbedBuilder } = require('discord.js');
const cfg = require('../../config/config');
const store = require('../../utils/ticketStore');
const { isStaff } = require('../../utils/auth');

module.exports = {
  customId: 'ticket:renameModal',
  async execute(client, interaction) {
    const channel = interaction.channel;
    const isTicket = channel.topic && channel.topic.includes('uid:');
    if (!isTicket) return interaction.reply({ ephemeral: true, content: 'This is not a ticket channel.' });

    if (!isStaff(interaction.member || interaction.user.id)) {
      return interaction.reply({ ephemeral: true, content: 'Only support can rename tickets.' });
    }

    const name = interaction.fields.getTextInputValue('name').toLowerCase().replace(/[^a-z0-9-]/g, '-');
    if (!/^[a-z0-9-]{3,24}$/.test(name)) {
      return interaction.reply({ ephemeral: true, content: 'Invalid name format.' });
    }

    const g = store.getGuild(channel.guild.id);
    const meta = g[channel.id];
    meta.customName = name;

    const newName = cfg.tickets.ticketNameFormat({ user: interaction.user, categoryId: meta.categoryId, priority: meta.priority, custom: name });
    await channel.setName(newName).catch(() => {});

    meta.lastActivity = Date.now();
    store.setGuild(channel.guild.id, g);
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(cfg.tickets.embedColor).setDescription(`✏️ Renamed to ${newName}`)], ephemeral: true });
  }
};
