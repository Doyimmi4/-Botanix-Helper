const { Collection } = require('discord.js');
const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');

function loadDir(dir) {
  const abs = path.join(__dirname, '..', dir);
  if (!fs.existsSync(abs)) return [];
  const files = fs.readdirSync(abs).filter(f => f.endsWith('.js'));
  return files.map(f => ({ name: f, full: path.join(abs, f) }));
}

function loadRecursive(dir) {
  const abs = path.join(__dirname, '..', dir);
  if (!fs.existsSync(abs)) return [];
  const results = [];
  for (const entry of fs.readdirSync(abs)) {
    const full = path.join(abs, entry);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      for (const f of fs.readdirSync(full).filter(f => f.endsWith('.js'))) {
        results.push({ name: f, full: path.join(full, f) });
      }
    } else if (entry.endsWith('.js')) {
      results.push({ name: entry, full });
    }
  }
  return results;
}

function loadEvents(client) {
  for (const { full } of loadDir('events')) {
    delete require.cache[require.resolve(full)];
    const evt = require(full);
    if (!evt || !evt.name || !evt.execute) continue;
    const once = Boolean(evt.once);
    client[once ? 'once' : 'on'](evt.name, (...args) => evt.execute(client, ...args));
    logger.info(`Loaded event ${evt.name}`);
  }
}

function loadCommands(client) {
  client.commands = new Collection();
  for (const { full } of loadDir('commands')) {
    delete require.cache[require.resolve(full)];
    const cmd = require(full);
    if (!cmd || !cmd.data || !cmd.execute) continue;
    client.commands.set(cmd.data.name, cmd);
    logger.info(`Loaded command /${cmd.data.name}`);
  }
}

function loadButtons(client) {
  client.buttons = new Collection();
  for (const { full } of loadRecursive('interactions/buttons')) {
    delete require.cache[require.resolve(full)];
    const btn = require(full);
    if (!btn || !btn.customId || !btn.execute) continue;
    client.buttons.set(btn.customId, btn);
    logger.info(`Loaded button ${btn.customId}`);
  }
}

function loadModals(client) {
  client.modals = new Collection();
  for (const { full } of loadRecursive('interactions/modals')) {
    delete require.cache[require.resolve(full)];
    const m = require(full);
    if (!m || !m.customId || !m.execute) continue;
    client.modals.set(m.customId, m);
    logger.info(`Loaded modal ${m.customId}`);
  }
}

function loadMenus(client) {
  client.menus = new Collection();
  for (const { full } of loadRecursive('interactions/menus')) {
    delete require.cache[require.resolve(full)];
    const m = require(full);
    if (!m || !m.customId || !m.execute) continue;
    client.menus.set(m.customId, m);
    logger.info(`Loaded menu ${m.customId}`);
  }
}

module.exports = { loadEvents, loadCommands, loadButtons, loadMenus, loadModals };
