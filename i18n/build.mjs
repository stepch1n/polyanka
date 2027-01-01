// Собирает английскую версию в папку en/ из русской и словаря en.json.
// Запуск: cd i18n && npm install && node build.mjs. Если появился новый текст без перевода, скрипт его покажет и остановится.
// Id вещей, ключи сохранений и формат ссылок не меняются: сейвы общие для обоих языков.
import fs from 'node:fs'; import { parse } from 'acorn'; import { createHash } from 'node:crypto';
const R = new URL('../', import.meta.url), O = new URL('en/', R), D = JSON.parse(fs.readFileSync(new URL('en.json', import.meta.url))), P = JSON.parse(fs.readFileSync(new URL('en-page.json', import.meta.url)));
// Метка версии у каждого файла: браузер не смешает старые файлы из памяти с новыми
{ const f = new URL('index.html', R), h = p => createHash('sha1').update(fs.readFileSync(new URL(p, R))).digest('hex').slice(0, 8), mod = ['vendor/three.js', ...fs.readdirSync(new URL('js3/', R)).filter(x => x.endsWith('.js')).sort().map(x => 'js3/' + x)];
  let s = fs.readFileSync(f, 'utf8').replace(/\n<script type="importmap">.*<\/script>/, '').replace(/((?:src|href)=")((?:js|js3|css|vendor)\/[\w.-]+)(?:\?v=\w+)?"/g, (m, a, p) => `${a}${p}?v=${h(p)}"`);
  const map = `<script type="importmap">${JSON.stringify({ imports: Object.fromEntries(mod.map(p => ['./' + p, `./${p}?v=${h(p)}`])) })}</script>`; s = s.replace('\n<link rel="modulepreload"', () => `\n${map}\n<link rel="modulepreload"`); fs.writeFileSync(f, s); }
const cy = /[А-Яа-яЁё]/, KEEP = new Set(['вход', 'ключ', 'е', 'ё']), miss = new Set(), used = new Set();
const tr = k => { if (KEEP.has(k)) { used.add(k); return k; } if (!(k in D)) { miss.add(k); return k; } used.add(k); return D[k]; };
const str = s => "'" + s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n') + "'", tpl = s => s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
const kids = n => Object.entries(n).filter(([k]) => k !== 'type').flatMap(([, v]) => Array.isArray(v) ? v : [v]).filter(v => v && typeof v.type === 'string');
function code(src, mod) {
  const cm = [], ast = parse(src, { ecmaVersion: 'latest', sourceType: mod ? 'module' : 'script', onComment: (b, t, s, e) => cm.push([s, e]) });
  const inner = (a, b, list) => { let o = '', p = a; for (const [s, e, t] of list.sort((x, y) => x[0] - y[0])) { if (s < p) continue; o += src.slice(p, s) + t; p = e; } return o + src.slice(p, b); };
  const edits = n => {
    if (n.type === 'Literal' && typeof n.value === 'string' && cy.test(n.value)) return [[n.start, n.end, str(tr(n.value))]];
    if (n.type === 'TemplateLiteral') {
      const ex = n.expressions.map(e => inner(e.start, e.end, edits(e)));
      if (!n.quasis.some(q => cy.test(q.value.cooked))) return n.expressions.map((e, i) => [e.start, e.end, ex[i]]);
      const t = tr(n.quasis.map((q, i) => q.value.cooked + (i < ex.length ? '${' + i + '}' : '')).join(''));
      return [[n.start, n.end, '`' + t.split(/(\$\{\d+\})/).map(p => /^\$\{\d+\}$/.test(p) ? '${' + ex[+p.slice(2, -1)] + '}' : tpl(p)).join('') + '`']];
    }
    if (n.type === 'Property' && !n.computed && n.key.type === 'Identifier' && cy.test(n.key.name)) return [[n.key.start, n.key.end, str(tr(n.key.name))], ...edits(n.value)];
    return kids(n).flatMap(edits);
  };
  return inner(0, src.length, [...edits(ast), ...cm.map(([s, e]) => [s, e, ''])]).replace(/^[ \t]*\n/gm, '');
}
const swap = (s, a, b) => { if (s.split(a).length !== 2) throw Error('не нашлось ровно одно место: ' + a); return s.replace(a, () => b); };
const PATCH = {
  'js/util.js': s => { s = swap(s, "{ id: 'ru', to: 'en/', name: 'English'", "{ id: 'en', to: '../', name: 'Русский'"); const m = s.match(/const plural = .*\n/)[0]; return swap(s, m, 'const plural = (n, one, few, many) => n === 1 ? one : many;\n'); },
  'js/games-new.js': s => swap(s, 'if (k.length === 1 && RU.includes(k)) key(k);', 'if (/^[a-z]$/.test(k)) key(k);')
};
fs.rmSync(O, { recursive: true, force: true });
for (const d of ['js', 'js3']) { fs.mkdirSync(new URL(d + '/', O), { recursive: true }); for (const f of fs.readdirSync(new URL(d + '/', R)).filter(f => f.endsWith('.js'))) { const p = d + '/' + f; let s = code(fs.readFileSync(new URL(p, R), 'utf8'), d === 'js3').replaceAll("toLocaleString('ru'", "toLocaleString('en'").replaceAll('../vendor/', '../../vendor/'); if (PATCH[p]) s = PATCH[p](s); parse(s, { ecmaVersion: 'latest', sourceType: d === 'js3' ? 'module' : 'script' }); fs.writeFileSync(new URL(p, O), s); } }
for (const f of ['index.html', 'podarok.html']) {
  let s = fs.readFileSync(new URL(f, R), 'utf8'); for (const [a, b] of Object.entries(P).sort((x, y) => y[0].length - x[0].length)) s = s.split(/(<script>[\s\S]*?<\/script>)/).map(x => x.split(a).join(x.startsWith('<script>') && a[0] !== "'" ? b.replace(/'/g, "\\'") : b)).join('');
  s = s.replaceAll('"./vendor/', '"../vendor/').replaceAll('"vendor/', '"../vendor/').replaceAll('"css/', '"../css/').replaceAll('"fonts/', '"../fonts/').replace("'https://stepch1n.github.io/polyanka/'", "'https://stepch1n.github.io/polyanka/en/'");
  for (const m of s.matchAll(/[^<>'"`]*[А-Яа-яЁё][^<>'"`]*/g)) miss.add(f + ': ' + m[0]); fs.writeFileSync(new URL(f, O), s);
}
const old = Object.keys(D).filter(k => !used.has(k)); if (old.length) console.log('Больше не нужны в словаре:', old);
if (miss.size) { console.log('Нет перевода:\n' + [...miss].map(m => JSON.stringify(m)).join('\n')); process.exit(1); }
console.log('Готово: en/');
