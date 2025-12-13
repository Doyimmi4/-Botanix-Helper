const { PermissionFlagsBits, ChannelType, CategoryChannel, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder, MessageFlags, OverwriteType } = require('discord.js');
const logger = require('../../utils/logger');
const cfg = require('../../config/config');
const { t } = require('../../utils/i18n');
const store = require('../../utils/ticketStore');
const { getStaffUsers } = require('../../utils/auth');
const mod = require('../../utils/moderationStore');

function buildControls(ticket) {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('ticket:close').setLabel('Close Ticket').setEmoji('🔒').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('ticket:claim').setLabel(ticket.claimedBy ? 'Unclaim Ticket' : 'Claim Ticket').setEmoji('📌').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId('ticket:rename').setLabel('Rename Ticket').setEmoji('✏️').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('ticket:priority').setLabel('Set Priority').setEmoji('🏷️').setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId('ticket:delete').setLabel('Delete Ticket').setEmoji('🗑️').setStyle(ButtonStyle.Danger)
  );
}

function buildSecondaryControls() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('ticket:reopen').setLabel('Reopen Ticket').setEmoji('🔁').setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId('ticket:transcript').setLabel('Generate Transcript').setEmoji('📄').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('ticket:inactive').setLabel('Mark Inactive').setEmoji('⏰').setStyle(ButtonStyle.Secondary)
  );
}

function userOpenTicketsCount(guildId, userId) {
  const g = store.getGuild(guildId);
  return Object.values(g).filter(t => t.creatorId === userId && t.status === 'open').length;
}

function userHasOpenInCategory(guildId, userId, cat) {
  const g = store.getGuild(guildId);
  return Object.values(g).some(t => t.creatorId === userId && t.categoryId === cat && t.status === 'open');
}

module.exports = {
  customId: 'ticket:select',
  async execute(client, interaction) {
    const guild = interaction.guild;
    const user = interaction.user;
    const locale = 'en';

    const value = interaction.values?.[0];
    const category = cfg.tickets.categories.find(c => c.id === value);
    if (!category) return interaction.reply({ content: 'Unknown category.', flags: MessageFlags.Ephemeral });

    if (cfg.tickets.onePerCategory && userHasOpenInCategory(guild.id, user.id, category.id)) {
      return interaction.reply({ flags: MessageFlags.Ephemeral, embeds: [new EmbedBuilder().setColor(category.color || cfg.tickets.embedColor).setDescription(t(locale, 'ticket.duplicate'))] });
    }

    if (userOpenTicketsCount(guild.id, user.id) >= cfg.tickets.perUserLimit) {
      return interaction.reply({ flags: MessageFlags.Ephemeral, content: 'You have reached your ticket limit.' });
    }

    // Block blacklisted users from creating tickets
    if (mod.isBlacklisted(guild.id, user.id)) {
      return interaction.reply({ flags: MessageFlags.Ephemeral, content: 'You are blacklisted from creating tickets.' });
    }

    if (!guild.members.me.permissions.has(PermissionFlagsBits.ManageChannels)) {
      logger.error('Missing ManageChannels permission to create ticket');
      return interaction.reply({ flags: MessageFlags.Ephemeral, content: t(locale, 'ticket.bot_missing_perms') });
    }

    const staffUserIds = (category.staffUserIds && category.staffUserIds.length ? category.staffUserIds : getStaffUsers());
    const staffRoleIds = Array.from(new Set([...(cfg.tickets.staffRoleIds || [])]));
    const ownerIds = Array.from(new Set([...(cfg.bot.owners || [])]));

    // Ensure member is cached to avoid overwrite resolution issues
    await guild.members.fetch(user.id).catch(() => {});
    for (const id of [...staffUserIds, ...ownerIds]) { await guild.members.fetch(id).catch(() => {}); }

    const priority = category.defaultPriority || 'low';
    const count = guild.channels.cache.filter(c => c.type === ChannelType.GuildText && c.name.startsWith(`ticket-${category.id}`)).size + 1;
    const name = cfg.tickets.ticketNameFormat({ user, categoryId: category.id, priority });

    const overwrites = [
      { id: guild.roles.everyone.id, type: OverwriteType.Role, deny: [PermissionFlagsBits.ViewChannel] },
      // Ticket opener
      { id: user.id, type: OverwriteType.Member, allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.AttachFiles,
        PermissionFlagsBits.EmbedLinks,
      ] },
      // Staff roles
      ...staffRoleIds.map(id => ({ id, type: OverwriteType.Role, allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.AttachFiles,
        PermissionFlagsBits.EmbedLinks,
      ]})),
      // Staff users
      ...staffUserIds.map(id => ({ id, type: OverwriteType.Member, allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.AttachFiles,
        PermissionFlagsBits.EmbedLinks,
      ] })),
      // Bot owners
      ...ownerIds.map(id => ({ id, type: OverwriteType.Member, allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.AttachFiles,
        PermissionFlagsBits.EmbedLinks,
      ] })),
    ];

    let parent = cfg.tickets.categoryParentId || null;

    // Auto-create category if no parent ID configured but a name is provided
    if (!parent && cfg.tickets.categoryParentName) {
      const existing = guild.channels.cache.find(c => c.type === ChannelType.GuildCategory && c.name.toLowerCase() === cfg.tickets.categoryParentName.toLowerCase());
      if (existing) {
        parent = existing.id;
      } else {
        try {
          const createdCat = await guild.channels.create({
            name: cfg.tickets.categoryParentName,
            type: ChannelType.GuildCategory,
            reason: 'Auto-created ticket category',
            permissionOverwrites: [
              { id: guild.roles.everyone.id, type: OverwriteType.Role, deny: [PermissionFlagsBits.ViewChannel] },
            ],
          });
          parent = createdCat.id;
        } catch (e) {
          logger.warn(`Could not auto-create category: ${e.message}`);
        }
      }
    }

    const channel = await guild.channels.create({
      name,
      type: ChannelType.GuildText,
      parent,
      topic: `Ticket for ${user.tag} | uid:${user.id} | category:${category.id} | priority:${priority}`,
      permissionOverwrites: overwrites,
      reason: `Ticket created by ${user.tag} (${user.id}) in category ${category.id}`,
    }).catch(err => {
      logger.error(`Failed to create channel: ${err.message}`);
      return null;
    });

    if (!channel) return interaction.reply({ flags: MessageFlags.Ephemeral, content: 'Could not create your ticket due to permissions. ❌' });

    const ticketMeta = {
      id: channel.id,
      guildId: guild.id,
      creatorId: user.id,
      categoryId: category.id,
      priority,
      createdAt: Date.now(),
      claimedBy: null,
      status: 'open',
      customName: null,
      lastActivity: Date.now(),
    };

    const g = store.getGuild(guild.id);
    g[channel.id] = ticketMeta;
    store.setGuild(guild.id, g);

    const welcome = new EmbedBuilder()
      .setColor(category.color || cfg.tickets.embedColor)
      .setTitle(`${category.emoji} ${category.label}`)
      .setDescription(t(locale, 'ticket.created_welcome', { user: `${user}` }))
      .setFooter({ text: `Priority: ${priority.toUpperCase()}` });

    const staffPing = staffUserIds.length ? ' ' + staffUserIds.map(id => `<@${id}>`).join(' ') : '';
    await channel.send({ content: `${user}${staffPing}`, embeds: [welcome], components: [buildControls(ticketMeta), buildSecondaryControls()] });

    logger.success(`Ticket created | User: ${user.tag} | Category: ${category.label}`);

    // Send log to configured channel, if available
    try {
      const logId = cfg.tickets.logChannelId;
      if (logId) {
        const logCh = guild.channels.cache.get(logId) || await guild.channels.fetch(logId).catch(() => null);
        if (logCh) {
          const logEmbed = new EmbedBuilder()
            .setColor(category.color || cfg.tickets.embedColor)
            .setTitle('🎫 Ticket Created')
            .addFields(
              { name: 'User', value: `${user} (${user.id})`, inline: true },
              { name: 'Channel', value: `${channel}`, inline: true },
              { name: 'Category', value: category.label || category.id, inline: true },
              { name: 'Priority', value: String(priority).toUpperCase(), inline: true },
            )
            .setTimestamp();
          await logCh.send({ embeds: [logEmbed] }).catch(() => {});
        }
      }
    } catch {}

    try {
      await interaction.reply({ flags: MessageFlags.Ephemeral, content: t(locale, 'ticket.created_ephemeral', { channel: `${channel}` }) });
    } catch (e) {
      // ignore
    }
  }
};
