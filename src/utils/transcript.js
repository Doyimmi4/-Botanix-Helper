const fs = require('fs');
const path = require('path');
const { AttachmentBuilder } = require('discord.js');
const logger = require('./logger');

function esc(s) {
  return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

async function generateHTML(channel) {
  const messages = await channel.messages.fetch({ limit: 100 });
  const sorted = [...messages.values()].sort((a, b) => a.createdTimestamp - b.createdTimestamp);

  const rows = await Promise.all(sorted.map(async (m) => {
    const author = esc(m.author?.tag || 'Unknown');
    const time = new Date(m.createdTimestamp).toLocaleString();
    const content = esc(m.content || '');

    const embeds = (m.embeds || []).map(e => `<div class="embed">${esc(e.data?.title || '')}<br/>${esc(e.data?.description || '')}</div>`).join('');
    const attachments = (m.attachments || []).map(a => `<a href="${a.url}" target="_blank">${esc(a.name)}</a>`).join(' ');

    return `<div class="msg"><span class="author">${author}</span> <span class="time">${time}</span><div class="content">${content}</div>${embeds}${attachments ? `<div class="atts">${attachments}</div>` : ''}</div>`;
  }));

  const html = `<!doctype html><html><head><meta charset="utf-8"/><title>Transcript ${esc(channel.name)}</title>
  <style>
    body{font-family:sans-serif;background:#fff;}
    .wrap{max-width:900px;margin:20px auto;padding:20px;border-radius:12px;border:1px solid #f1e6ff;background:linear-gradient(180deg,#fff 0%,#fff6fb 100%)}
    .title{font-weight:700;color:#d69df6}
    .msg{border-bottom:1px dashed #f1e6ff;padding:10px 0}
    .author{color:#8a7bb7;font-weight:600}
    .time{color:#aaa;margin-left:8px}
    .content{margin-top:6px;white-space:pre-wrap}
    .embed{background:#f7f2ff;border:1px solid #e9ddff;padding:8px;border-radius:8px;margin-top:6px}
    .atts a{display:inline-block;margin-right:8px;color:#7aa7ff}
  </style></head><body><div class="wrap">
  <div class="title">Transcript for #${esc(channel.name)}</div>
  ${rows.join('\n')}
  </div></body></html>`;

  return html;
}

async function saveTranscript(channel) {
  const html = await generateHTML(channel);
  const dir = path.join(__dirname, '..', '..', 'transcripts', channel.guild.id);
  const file = path.join(dir, `${channel.id}.html`);
  await fs.promises.mkdir(dir, { recursive: true });
  await fs.promises.writeFile(file, html, 'utf8');
  logger.success(`Transcript written ${file}`);
  return file;
}

async function asAttachment(channel) {
  const html = await generateHTML(channel);
  return new AttachmentBuilder(Buffer.from(html, 'utf8'), { name: `${channel.name}.html` });
}

module.exports = { saveTranscript, asAttachment };
