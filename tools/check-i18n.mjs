// Translation check for the website: tools/content/{de,en,uk,ru}.mjs must have the same
// structure (every key/array path in every language, no empty text).  node tools/check-i18n.mjs
const L = ['de', 'en', 'uk', 'ru'];
const mods = {}; for (const l of L) { const m = await import(new URL('./content/' + l + '.mjs', import.meta.url)); mods[l] = m.default || m; }
function paths(o, pre = '', out = new Map()) {
  if (Array.isArray(o)) { out.set(pre + '[len]', o.length); o.forEach((v, i) => paths(v, pre + '[' + i + ']', out)); }
  else if (o && typeof o === 'object') Object.keys(o).forEach(k => paths(o[k], pre ? pre + '.' + k : k, out));
  else out.set(pre, o);
  return out;
}
const P = Object.fromEntries(L.map(l => [l, paths(mods[l])]));
let fail = 0; const all = new Set(); L.forEach(l => P[l].forEach((v, k) => all.add(k)));
const texts = [...all].filter(k => !k.endsWith('[len]'));
for (const l of L) {
  const miss = texts.filter(k => !P[l].has(k)), empty = texts.filter(k => P[l].has(k) && typeof P[l].get(k) === 'string' && !P[l].get(k).trim());
  const lens = [...all].filter(k => k.endsWith('[len]') && P[l].get(k) !== P.de.get(k));
  const same = l === 'de' ? 0 : texts.filter(k => typeof P[l].get(k) === 'string' && P[l].get(k).length > 12 && P[l].get(k) === P.de.get(k)).length;
  const bad = miss.length + empty.length + lens.length; if (bad) fail++;
  console.log((bad ? 'FAIL ' : 'PASS ') + l + ': ' + (texts.length - miss.length - empty.length) + '/' + texts.length + ' texts' + (same ? ' (gleich DE, >12 Zeichen: ' + same + ')' : '') + (bad ? '\n     missing ' + miss.slice(0, 8) + ' empty ' + empty.slice(0, 8) + ' list-length ' + lens.slice(0, 5) : ''));
}
process.exit(fail ? 1 : 0);
