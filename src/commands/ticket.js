const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, MessageFlags } = require('discord.js');
const cfg = require('../config/config');
const { t } = require('../utils/i18n');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ticket')
    .setDescription('Send the ticket panel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand(s => s.setName('panel').setDescription('Send ticket panel'))
    .addSubcommand(s => s.setName('stats').setDescription('Show ticket stats')),

  async execute(client, interaction) {
    const sub = interaction.options.getSubcommand();
    const locale = 'en';

    if (sub === 'stats') {
      const embed = new EmbedBuilder()
        .setColor(cfg.tickets.embedColor)
        .setTitle(t(locale, 'ticket.stats_title'))
        .setDescription(t(locale, 'ticket.stats_desc', { total: 0, open: 0, closed: 0 }));
      return interaction.reply({ embeds: [embed], ephemeral: true });
    }

    // Highlight "Design / Media" by listing it first and adding a star prefix
    const categories = [...cfg.tickets.categories];
    const designIndex = categories.findIndex(c => c.id === 'design');
    if (designIndex > -1) {
      const design = categories.splice(designIndex, 1)[0];
      categories.unshift({ ...design, label: `⭐ ${design.label.toUpperCase()}` });
    }

    const menu = new StringSelectMenuBuilder()
      .setCustomId('ticket:select')
      .setPlaceholder('Select a category to begin')
      .addOptions(
        categories.map(c => ({ label: c.label, description: c.description, value: c.id, emoji: c.emoji }))
      );

    const row = new ActionRowBuilder().addComponents(menu);

    const embed = new EmbedBuilder()
      .setColor(cfg.tickets.embedColor)
      .setTitle('🌸 Need a Little Help? You’re in the Right Place 🌸')
      .setDescription([
        'Take a deep breath and choose the category that best matches what you need right now.  ',
        'Our support space is designed to be calm, respectful, and welcoming for everyone.\n',
        'Once you select a category, a friendly member of our team will join you as soon as possible to assist with care and attention.  ',
        'There’s no rush — we’re here to help at your pace ✨\n',
        'Please remember:',
        '💗 Be kind to yourself and others',
        '🌷 Speak freely and respectfully',
        '🌙 This is a safe, cozy, and judgment-free space\n',
        '_Soft pastel support • gentle communication • cozy vibes only_'
      ].join('\n'))
      .setFooter({ text: 'Soft pastel support • be kind, be cozy • Botanix Helper' });

    await interaction.reply({ embeds: [embed], components: [row] });
  }
};
