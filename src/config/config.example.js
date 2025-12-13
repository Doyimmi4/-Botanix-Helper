module.exports = {
  bot: {
    presence: {
      activities: [{ type: 2, name: "soft pastel vibes 💗" }],
      status: "online",
    },
    owners: ['1449210293484912744'],
    shardCloud: { enabled: true },
    debug: false,
  },

  i18n: {
    defaultLocale: 'en',
  },

  priorities: [
    { id: 'low', label: 'Low', emoji: '🩵', color: '#b3e5ff', slaHours: 48 },
    { id: 'medium', label: 'Medium', emoji: '💜', color: '#c9b6ff', slaHours: 24 },
    { id: 'high', label: 'High', emoji: '💗', color: '#ffb3d9', slaHours: 8 },
    { id: 'urgent', label: 'Urgent', emoji: '💥', color: '#ff9aa2', slaHours: 2 },
  ],

  tickets: {
    categoryParentId: null,
    transcriptCategoryId: null,
    logChannelId: null,

    perUserLimit: 2,
    onePerCategory: true,
    autoTranscriptOnClose: true,
    warnBeforeAutoCloseMins: 15,
    autoCloseAfterHours: 72,

    categories: [
      {
        id: 'general',
        label: 'General Support',
        description: 'Friendly help for anything! ',
        emoji: '💗',
        staffUserIds: ['1449210293484912744','1449210358786035835'],
        color: '#ffb3d9',
        defaultPriority: 'low',
      },
      {
        id: 'technical',
        label: 'Technical Support',
        description: 'Bugs, errors, or setup issues',
        emoji: '⚙️',
        staffUserIds: ['1449210293484912744','1449210358786035835'],
        color: '#b3c6ff',
        defaultPriority: 'medium',
      },
      {
        id: 'billing',
        label: 'Billing',
        description: 'Invoices, payments, refunds',
        emoji: '🧾',
        staffUserIds: ['1449210293484912744','1449210358786035835'],
        color: '#d9b3ff',
        defaultPriority: 'medium',
      },
      {
        id: 'reports',
        label: 'Reports',
        description: 'Report issues or users',
        emoji: '🛡️',
        staffUserIds: ['1449210293484912744','1449210358786035835'],
        color: '#ffd1b3',
        defaultPriority: 'high',
      },
      {
        id: 'design',
        label: 'Design / Media',
        description: 'Graphics, branding, media',
        emoji: '🎨',
        staffUserIds: ['1449210293484912744','1449210358786035835'],
        color: '#b3ffd9',
        defaultPriority: 'low',
      },
    ],

    embedColor: '#ffc6e5',
    staffUsers: ['1449210293484912744','1449210358786035835'],
    ticketNameFormat: ({ user, categoryId, priority, custom }) => `ticket-${categoryId}-${priority}-${custom || user.username}`,
  },
};
