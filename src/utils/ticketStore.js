const fs = require('fs');
const path = require('path');
const logger = require('./logger');

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const FILE = path.join(DATA_DIR, 'tickets.json');

function ensure() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, JSON.stringify({ tickets: {} }, null, 2));
}

function load() {
  ensure();
  try {
    return JSON.parse(fs.readFileSync(FILE, 'utf8'));
  } catch (e) {
    logger.error(`ticketStore load failed: ${e.message}`);
    return { tickets: {} };
  }
}

function save(data) {
  ensure();
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

function getGuild(guildId) {
  const db = load();
  db.tickets[guildId] ||= {};
  return db.tickets[guildId];
}

function setGuild(guildId, obj) {
  const db = load();
  db.tickets[guildId] = obj;
  save(db);
}

module.exports = { load, save, getGuild, setGuild };
