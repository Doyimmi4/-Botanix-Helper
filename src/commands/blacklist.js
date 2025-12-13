const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const cfg = require('../config/config');
const { isStaff } = require('../utils/auth');
const mod = require('../utils/moderationStore');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('blacklist')
    .setDescription('Manage ticket blacklist')
    .addSubcommand(sc => sc.setName('add').setDescription('Add a user to blacklist')
      .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
      .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false)))
    .addSubcommand(sc => sc.setName('remove').setDescription('Remove a user from blacklist')
      .addUserOption(o => o.setName('user').setDescription('User').setRequired(true)))
    .addSubcommand(sc => sc.setName('list').setDescription('Show blacklist')),

  async execute(client, interaction) {
    if (!isStaff(interaction.member || interaction.user.id)) {
      return interaction.reply({ ephemeral: true, content: 'Only support can use this.' });
    }

    const sub = interaction.options.getSubcommand();
    const user = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || '';

    if (sub === 'add') {
      const ok = mod.addBlacklist(interaction.guild.id, user.id, reason, interaction.user.id);
      return interaction.reply({ ephemeral: true, content: ok ? `Added ${user.tag} to blacklist.` : `${user.tag} is already blacklisted.` });
    }
    if (sub === 'remove') {
      const ok = mod.removeBlacklist(interaction.guild.id, user.id);
      return interaction.reply({ ephemeral: true, content: ok ? `Removed ${user.tag} from blacklist.` : `${user.tag} was not blacklisted.` });
    }
    if (sub === 'list') {
      const list = mod.getBlacklist(interaction.guild.id);
      if (!list.length) return interaction.reply({ ephemeral: true, content: 'Blacklist is empty.' });
      const lines = await Promise.all(list.map(async e => {
        const u = await client.users.fetch(e.userId).catch(() => null);
        const name = u ? `${u.tag}` : e.userId;
        return `- ${name} (${e.userId}) • by <@${e.staffId}> • ${e.reason || 'no reason'}`;
      }));
      const embed = new EmbedBuilder().setColor(cfg.tickets.embedColor).setTitle('Ticket Blacklist').setDescription(lines.join('\n'));
      return interaction.reply({ ephemeral: true, embeds: [embed] });
    }

    return interaction.reply({ ephemeral: true, content: 'Unknown subcommand' });
  }
};
