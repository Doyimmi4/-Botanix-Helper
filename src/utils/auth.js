const cfg = require('../config/config');

function unique(arr) {
  return Array.from(new Set(arr.filter(Boolean)));
}

function getStaffUsers() {
  const cats = (cfg.tickets.categories || []).flatMap(c => c.staffUserIds || []);
  const global = cfg.tickets.staffUsers || [];
  return unique([...global, ...cats]);
}

function isOwner(userId) {
  return (cfg.bot.owners || []).includes(userId);
}

function memberHasStaffRole(member) {
  const staffRoleIds = cfg.tickets.staffRoleIds || [];
  if (!member || !Array.isArray(staffRoleIds) || staffRoleIds.length === 0) return false;
  try {
    const roles = member.roles?.cache ? Array.from(member.roles.cache.keys()) : (member.roles || []);
    return roles.some(rid => staffRoleIds.includes(rid));
  } catch {
    return false;
  }
}

// isStaff supports either a userId (string) or a GuildMember object
function isStaff(userOrMember) {
  // If GuildMember provided, check roles as well
  if (userOrMember && typeof userOrMember === 'object') {
    const member = userOrMember;
    const uid = member.user?.id || member.id;
    return isOwner(uid) || getStaffUsers().includes(uid) || memberHasStaffRole(member);
  }

  const userId = String(userOrMember);
  return isOwner(userId) || getStaffUsers().includes(userId);
}

function canClose(userId, openerId) {
  return isStaff(userId) || userId === openerId;
}

module.exports = { isOwner, isStaff, canClose, getStaffUsers, memberHasStaffRole };