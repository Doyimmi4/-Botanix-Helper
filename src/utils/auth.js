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

function isStaff(userId) {
  return isOwner(userId) || getStaffUsers().includes(userId);
}

function canClose(userId, openerId) {
  return isStaff(userId) || userId === openerId;
}

module.exports = { isOwner, isStaff, canClose, getStaffUsers };