const fs = require('fs');
const path = require('path');

let cache = {};
let defaultLocale = 'en';

function load(localeDir, def = 'en') {
  defaultLocale = def;
  cache = {};
  for (const file of fs.readdirSync(localeDir).filter(f => f.endsWith('.json'))) {
    const loc = path.basename(file, '.json');
    try {
      cache[loc] = JSON.parse(fs.readFileSync(path.join(localeDir, file), 'utf8'));
    } catch {
      // ignore
    }
  }
}

function t(locale, key, vars = {}) {
  const obj = (cache[locale] || cache[defaultLocale]) || {};
  const val = key.split('.').reduce((o, k) => (o || {})[k], obj);
  if (!val) return key;
  return val.replace(/\{(.*?)\}/g, (_, v) => String(vars[v] ?? `{${v}}`));
}

module.exports = { load, t };
