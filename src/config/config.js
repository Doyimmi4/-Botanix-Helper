const base = require('./config.example');

function parseIdList(v) {
  if (!v) return [];
  return String(v)
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
}

// Clone base while preserving functions
const cfg = {
  ...base,
  bot: { ...base.bot },
  i18n: { ...base.i18n },
  tickets: { ...base.tickets },
};

// Merge owners from .env
const envOwners = parseIdList(process.env.BOT_OWNERS);
cfg.bot.owners = Array.from(new Set([...(cfg.bot.owners || []), ...envOwners]));

// Merge global staff from .env
const envStaff = parseIdList(process.env.STAFF_USERS);
cfg.tickets.staffUsers = Array.from(new Set([...(cfg.tickets.staffUsers || []), ...envStaff]));

// Merge staff role IDs from .env
const envStaffRoles = parseIdList(process.env.STAFF_ROLE_IDS);
cfg.tickets.staffRoleIds = Array.from(new Set([...(cfg.tickets.staffRoleIds || []), ...envStaffRoles]));

// Optional overrides from .env
if (process.env.EMBED_COLOR) cfg.tickets.embedColor = process.env.EMBED_COLOR;
if (process.env.DEFAULT_LOCALE) cfg.i18n.defaultLocale = process.env.DEFAULT_LOCALE;
if (process.env.TICKET_PER_USER_LIMIT) cfg.tickets.perUserLimit = Number(process.env.TICKET_PER_USER_LIMIT) || cfg.tickets.perUserLimit;
if (process.env.TICKET_ONE_PER_CATEGORY) cfg.tickets.onePerCategory = String(process.env.TICKET_ONE_PER_CATEGORY).toLowerCase() === 'true';
if (process.env.TICKET_AUTO_TRANSCRIPT) cfg.tickets.autoTranscriptOnClose = String(process.env.TICKET_AUTO_TRANSCRIPT).toLowerCase() === 'true';
if (process.env.TICKET_WARN_BEFORE_AUTOCLOSE_MINS) cfg.tickets.warnBeforeAutoCloseMins = Number(process.env.TICKET_WARN_BEFORE_AUTOCLOSE_MINS) || cfg.tickets.warnBeforeAutoCloseMins;
if (process.env.TICKET_AUTOCLOSE_HOURS) cfg.tickets.autoCloseAfterHours = Number(process.env.TICKET_AUTOCLOSE_HOURS) || cfg.tickets.autoCloseAfterHours;

if (process.env.TICKET_PARENT_ID) cfg.tickets.categoryParentId = process.env.TICKET_PARENT_ID || null;
if (process.env.TRANSCRIPT_PARENT_ID) cfg.tickets.transcriptCategoryId = process.env.TRANSCRIPT_PARENT_ID || null;
if (process.env.LOG_CHANNEL_ID) cfg.tickets.logChannelId = process.env.LOG_CHANNEL_ID || null;

// Optional names for auto-created categories
if (process.env.TICKET_PARENT_NAME) cfg.tickets.categoryParentName = process.env.TICKET_PARENT_NAME;
if (process.env.TRANSCRIPT_PARENT_NAME) cfg.tickets.transcriptCategoryName = process.env.TRANSCRIPT_PARENT_NAME;

// Defaults: if neither ID nor name provided, bot will use these names automatically
if (!cfg.tickets.categoryParentId && !cfg.tickets.categoryParentName) cfg.tickets.categoryParentName = 'tickets';
if (!cfg.tickets.transcriptCategoryId && !cfg.tickets.transcriptCategoryName) cfg.tickets.transcriptCategoryName = 'transcripts';

// Ensure ticketNameFormat exists
if (typeof cfg.tickets.ticketNameFormat !== 'function') {
  cfg.tickets.ticketNameFormat = ({ user, categoryId, priority, custom }) => `ticket-${categoryId}-${priority}-${custom || user.username}`;
}

module.exports = cfg;
