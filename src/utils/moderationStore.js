const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const FILE = path.join(DATA_DIR, 'moderation.json');

function ensureFile() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, JSON.stringify({ guilds: {} }, null, 2));
}

function readState() {
  ensureFile();
  try {
    const raw = fs.readFileSync(FILE, 'utf8');
    const json = JSON.parse(raw || '{}');
    if (!json.guilds || typeof json.guilds !== 'object') json.guilds = {};
    return json;
  } catch {
    return { guilds: {} };
  }
}

function writeState(state) {
  ensureFile();
  fs.writeFileSync(FILE, JSON.stringify(state, null, 2));
}

function getGuild(state, guildId) {
  if (!state.guilds[guildId]) state.guilds[guildId] = { blacklist: [], warns: {} };
  const g = state.guilds[guildId];
  if (!Array.isArray(g.blacklist)) g.blacklist = [];
  if (!g.warns || typeof g.warns !== 'object') g.warns = {};
  return g;
}

// Blacklist APIs
function isBlacklisted(guildId, userId) {
  const state = readState();
  const g = getGuild(state, guildId);
  return g.blacklist.some(e => e.userId === userId);
}

function addBlacklist(guildId, userId, reason = '', staffId = null) {
  const state = readState();
  const g = getGuild(state, guildId);
  if (!g.blacklist.some(e => e.userId === userId)) {
    g.blacklist.push({ userId, reason, staffId, at: Date.now() });
    writeState(state);
    return true;
  }
  return false;
}

function removeBlacklist(guildId, userId) {
  const state = readState();
  const g = getGuild(state, guildId);
  const before = g.blacklist.length;
  g.blacklist = g.blacklist.filter(e => e.userId !== userId);
  writeState(state);
  return g.blacklist.length < before;
}

function getBlacklist(guildId) {
  const state = readState();
  const g = getGuild(state, guildId);
  return g.blacklist;
}

// Warn APIs
function addWarn(guildId, userId, reason = '', staffId = null) {
  const state = readState();
  const g = getGuild(state, guildId);
  if (!Array.isArray(g.warns[userId])) g.warns[userId] = [];
  g.warns[userId].push({ reason, staffId, at: Date.now() });
  writeState(state);
  return g.warns[userId].length;
}

function getWarns(guildId, userId) {
  const state = readState();
  const g = getGuild(state, guildId);
  return Array.isArray(g.warns[userId]) ? g.warns[userId] : [];
}

function getWarnCount(guildId, userId) {
  return getWarns(guildId, userId).length;
}

module.exports = {
  isBlacklisted,
  addBlacklist,
  removeBlacklist,
  getBlacklist,
  addWarn,
  getWarns,
  getWarnCount,
};
