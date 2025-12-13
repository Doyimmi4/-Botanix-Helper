const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const cfg = require('../config/config');
const { isStaff } = require('../utils/auth');
const mod = require('../utils/moderationStore');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Warn a user for ticket misuse or policy violations')
    .addUserOption(o => o.setName('user').setDescription('User to warn').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false)),

  async execute(client, interaction) {
    if (!isStaff(interaction.member || interaction.user.id)) {
      return interaction.reply({ ephemeral: true, content: 'Only support can use this.' });
    }

    const user = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || '';
    const count = mod.addWarn(interaction.guild.id, user.id, reason, interaction.user.id);

    const embed = new EmbedBuilder()
      .setColor(cfg.tickets.embedColor)
      .setTitle('User Warned')
      .setDescription(`${user} has been warned. Total warns: ${count}`)
      .addFields(
        { name: 'Reason', value: reason || 'No reason provided', inline: false },
        { name: 'By', value: `<@${interaction.user.id}>`, inline: true },
      );

    return interaction.reply({ ephemeral: true, embeds: [embed] });
  }
};
