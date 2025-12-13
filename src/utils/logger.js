const chalk = require('chalk').default
const gradient = require('gradient-string');
const boxen = require('boxen').default;
const figlet = require('figlet');

let DEBUG = false;

const levelStyles = {
  INFO: { icon: '🌸', color: (s) => chalk.hex('#e6a3ff')(s) },
  SUCCESS: { icon: '✨', color: (s) => chalk.hex('#9ae6b4')(s) },
  WARN: { icon: '⚠️', color: (s) => chalk.hex('#fbd38d')(s) },
  ERROR: { icon: '❌', color: (s) => chalk.hex('#feb2b2')(s) },
  DEBUG: { icon: '🧠', color: (s) => chalk.hex('#b3e5ff')(s) },
};

function timestamp() {
  const d = new Date();
  const pad = (n, w = 2) => String(n).padStart(w, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}`;
}

function line(level, message, shardId) {
  const l = (level || 'INFO').toUpperCase();
  const style = levelStyles[l] || levelStyles.INFO;
  const ts = chalk.gray(`[${timestamp()}]`);
  const tag = style.color(`${style.icon} ${l.padEnd(7)}`);
  const shard = shardId !== undefined ? chalk.gray(`S${shardId}`) + ' ' : '';
  return `${ts} ${shard}${tag} ${message}`;
}

function print(level, message, shardId) {
  if (level === 'DEBUG' && !DEBUG) return;
  const text = typeof message === 'string' ? message : JSON.stringify(message, null, 2);
  console.log(line(level, text, shardId));
}

function banner({ shards = 1, guilds = 0, version = '1.0.0', name = 'PASTEL TICKET BOT' } = {}) {
  const header = boxen(
    [
      `  🌸  ${name} ONLINE  🌸`,
      `  Shards: ${shards} | Guilds: ${guilds}`,
      `  Version: ${version}`,
    ].join('\n'),
    {
      padding: 1,
      margin: 1,
      borderStyle: 'round',
      borderColor: 'magenta',
      title: gradient.pastel('Pastel Ticket Bot'),
      titleAlignment: 'center',
    }
  );

  const ascii = figlet.textSync('Pastel Ticket', { horizontalLayout: 'fitted' });
  const blended = gradient(['#ffc6e5', '#c9b6ff', '#b3e5ff'])(ascii);

  console.log(header);
  console.log(blended);
}

function setDebug(v) { DEBUG = !!v; }

module.exports = {
  info: (msg, shardId) => print('INFO', msg, shardId),
  success: (msg, shardId) => print('SUCCESS', msg, shardId),
  warn: (msg, shardId) => print('WARN', msg, shardId),
  error: (msg, shardId) => print('ERROR', msg, shardId),
  debug: (msg, shardId) => print('DEBUG', msg, shardId),
  banner,
  setDebug,
};
