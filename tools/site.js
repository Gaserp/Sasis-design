'use strict';
/* Perakit situs dari sumber (tanpa minify, tanpa dependensi, Node 18+).
 *
 * Dipakai oleh server pratinjau (tools/serve.js). Hasilnya sengaja sama persis dengan
 * `npm run build` (tools/bundle.js + tools/mk_readable.js), sehingga yang Anda lihat di
 * pratinjau adalah kode yang sama dengan yang nanti dirilis ke produksi.
 *
 * Peta plugin: tiap plugin = satu folder sumber `e*.js` (mesin) + `s*.js` (antarmuka) yang digabung
 * menjadi satu IIFE yang mengekspos `window.<NS>`. Plugin baru cukup ditambahkan ke PLUGINS.
 */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const R = (...p) => path.join(ROOT, ...p);
const STY = 'html.lg-hold #startScreen{display:none!important}';

const PLUGINS = [
  { ns: 'LG', dir: 'logo/src', url: '/lg.js', label: 'Logo & Brand Studio' }
];

const sha = (b, n) => crypto.createHash('sha256').update(b).digest('hex').slice(0, n || 12);

/* Urutan modul: semua e* (mesin) dulu, lalu s* (antarmuka); di dalam tiap golongan menurut angka. */
function modules(dir) {
  return fs.readdirSync(R(dir)).filter(f => /^[es]\d.*\.js$/.test(f))
    .sort((a, b) => (a[0] === b[0] ? 0 : a[0] === 'e' ? -1 : 1) || parseInt(a.slice(1)) - parseInt(b.slice(1)));
}
function bundle(p) {
  const files = modules(p.dir);
  return '(function(){\n"use strict";\nconst ' + p.ns + '={};\n' +
    files.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(R(p.dir, f), 'utf8')).join('\n') +
    '\nwindow.' + p.ns + '=' + p.ns + ';\n})();\n';
}
const active = () => PLUGINS.filter(p => fs.existsSync(R(p.dir)));

/* index.html: base.html + gaya/pra-skrip di kepala + <script defer> tiap plugin di ekor.
 * opts.src(p) -> alamat skrip plugin (default: relatif seperti mk_readable.js).
 * opts.badge  -> HTML tambahan sebelum </body> (lencana pratinjau). */
function index(opts) {
  opts = opts || {};
  const base = fs.readFileSync(R('app/base.html'), 'utf8');
  const pre = fs.readFileSync(R('logo/src/pre.js'), 'utf8').replace(/\s+$/, '');
  const hm = /<head(?:\s[^>]*)?>/i.exec(base); if (!hm) throw new Error('tidak ada <head>');
  const at = hm.index + hm[0].length;
  let h = base.slice(0, at) + '<style>' + STY + '</style><script>' + pre + '</script>' + base.slice(at);
  const bi = h.toLowerCase().lastIndexOf('</body>'); if (bi < 0) throw new Error('tidak ada </body>');
  const tags = active().map(p => '<script defer src="' + (opts.src ? opts.src(p) : p.url.slice(1)) + '"></script>\n').join('');
  return h.slice(0, bi) + tags + (opts.badge || '') + h.slice(bi);
}

module.exports = { ROOT, R, PLUGINS, active, bundle, index, modules, sha };
