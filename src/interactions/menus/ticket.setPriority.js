const { EmbedBuilder } = require('discord.js');
const cfg = require('../../config/config');
const store = require('../../utils/ticketStore');
const { isStaff } = require('../../utils/auth');

module.exports = {
  customId: 'ticket:setPriority',
  async execute(client, interaction) {
    const channel = interaction.channel;
    const isTicket = channel.topic && channel.topic.includes('uid:');
    if (!isTicket) return interaction.reply({ ephemeral: true, content: 'This is not a ticket channel.' });

    if (!isStaff(interaction.member || interaction.user.id)) {
      return interaction.reply({ ephemeral: true, content: 'Only support can set priority.' });
    }

    const selected = interaction.values?.[0];
    const pri = cfg.priorities.find(p => p.id === selected);
    if (!pri) return interaction.reply({ ephemeral: true, content: 'Unknown priority' });

    const g = store.getGuild(channel.guild.id);
    const meta = g[channel.id];
    meta.priority = pri.id;
    meta.lastActivity = Date.now();
    store.setGuild(channel.guild.id, g);

    // rename
    const custom = meta.customName || interaction.user.username;
    const newName = cfg.tickets.ticketNameFormat({ user: interaction.user, categoryId: meta.categoryId, priority: pri.id, custom });
    await channel.setName(newName).catch(() => {});

    await interaction.reply({ embeds: [new EmbedBuilder().setColor(pri.color).setDescription(`🏷️ Priority set to ${pri.label}`)], ephemeral: true });
  }
};
