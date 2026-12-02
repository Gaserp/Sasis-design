#!/usr/bin/env node
'use strict';
/* Server pratinjau (dev) Sasis Design — tanpa dependensi, Node 18+.
 *
 *   npm run dev                      -> http://localhost:8080
 *   node tools/serve.js --port=3000  -> port lain
 *   node tools/serve.js --pull=30    -> tiap 30 detik tarik commit baru dari GitHub (git fetch + merge --ff-only)
 *
 * Situs dirakit dari sumber setiap kali diminta (tools/site.js), jadi hasil sunting langsung terlihat setelah
 * halaman dimuat ulang. Hanya alamat yang didaftar di bawah yang dilayani (isi repo lain, seperti .git dan db/,
 * tidak pernah terbuka). Lencana oranye "DEV · cabang@commit" di pojok kiri bawah menandai bahwa ini pratinjau,
 * bukan produksi. Pratinjau memakai database cloud yang sama dengan produksi.
 */
const http = require('http'), { execFile } = require('child_process');
const site = require('./site.js');

const arg = n => { const a = process.argv.find(x => x === '--' + n || x.startsWith('--' + n + '=')); return a ? (a.includes('=') ? a.split('=')[1] : '1') : null; };
const PORT = +(arg('port') || process.env.PORT || 8080);
const HOST = arg('host') || process.env.HOST || '0.0.0.0';
const PULL = +(arg('pull') || process.env.SASIS_PULL || 0);        // detik; 0 = tarik otomatis mati
const log = m => console.log('[' + new Date().toISOString().slice(11, 19) + '] ' + m);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const git = (...args) => new Promise((ok, no) => execFile('git', args, { cwd: site.ROOT, timeout: 25000, env: Object.assign({}, process.env, { GIT_TERMINAL_PROMPT: '0' }) },
  (e, out, err) => e ? no(new Error(String(err || e.message).trim())) : ok(String(out).trim())));

let info = { branch: '?', sha: 'lokal', date: '', subject: '' };
async function readInfo() {
  try {
    const [b, l] = await Promise.all([git('rev-parse', '--abbrev-ref', 'HEAD'), git('log', '-1', '--format=%h%x09%cI%x09%s')]);
    const p = l.split('\t'); info = { branch: b, sha: p[0], date: p[1] || '', subject: p.slice(2).join('\t') };
  } catch (e) { /* bukan repo git: pakai nilai bawaan */ }
}

/* ---- tarik otomatis dari GitHub (hanya bila tidak ada perubahan lokal dan bisa di-fast-forward) ---- */
let pulling = false, warned = false;
async function pull() {
  if (pulling) return; pulling = true;
  try {
    const br = await git('rev-parse', '--abbrev-ref', 'HEAD');
    if (br === 'HEAD') return;                                       // detached: tidak ada cabang untuk diikuti
    if (await git('status', '--porcelain', '--untracked-files=no')) { if (!warned) log('Ada perubahan lokal: tarik otomatis dilewati.'); warned = true; return; }
    warned = false;
    await git('fetch', '--quiet', 'origin', br);
    const behind = parseInt(await git('rev-list', '--count', 'HEAD..origin/' + br), 10) || 0;
    if (behind > 0) { await git('merge', '--ff-only', '--quiet', 'origin/' + br); await readInfo(); log('Diperbarui dari GitHub: ' + behind + ' commit baru, sekarang ' + info.branch + '@' + info.sha + '.'); }
  } catch (e) { log('Tarik otomatis gagal: ' + String(e.message).split('\n')[0]); }
  finally { pulling = false; }
}

const SEC = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'strict-origin-when-cross-origin' };
const send = (q, s, code, type, body) => { s.writeHead(code, Object.assign({ 'Content-Type': type }, SEC)); s.end(q.method === 'HEAD' ? undefined : body); };

const badge = () => '<div id="devBadge" title="Pratinjau DEV, bukan produksi. Klik untuk menyembunyikan." style="position:fixed;left:8px;bottom:8px;z-index:2147483000;font:600 11px/1.2 system-ui,sans-serif;color:#fff;background:#b45309;padding:4px 9px;border-radius:999px;box-shadow:0 1px 4px rgba(0,0,0,.35);opacity:.92;cursor:pointer">DEV · ' + esc(info.branch + '@' + info.sha) + '</div>' +
  '<script>(function(){var b=document.getElementById("devBadge");if(b)b.addEventListener("click",function(){b.remove()});document.title="[DEV] "+document.title})()</script>\n';

const server = http.createServer((q, s) => {
  if (q.method !== 'GET' && q.method !== 'HEAD') return send(q, s, 405, 'text/plain; charset=utf-8', 'metode tidak didukung');
  let u; try { u = decodeURIComponent(String(q.url || '/').split('?')[0]); } catch (e) { return send(q, s, 400, 'text/plain; charset=utf-8', 'alamat tidak valid'); }
  try {
    if (u === '/' || u === '/index.html') return send(q, s, 200, 'text/html; charset=utf-8', site.index({ src: p => p.url + '?v=' + site.sha(site.bundle(p)), badge: badge() }));
    const p = site.active().find(x => x.url === u);
    if (p) return send(q, s, 200, 'text/javascript; charset=utf-8', site.bundle(p));
    if (u === '/healthz') return send(q, s, 200, 'application/json; charset=utf-8', JSON.stringify(Object.assign({ ok: true }, info)));
    if (u === '/robots.txt') return send(q, s, 200, 'text/plain; charset=utf-8', 'User-agent: *\nDisallow: /\n');
    return send(q, s, 404, 'text/plain; charset=utf-8', 'tidak ada');
  } catch (e) { log('Galat saat merakit ' + u + ': ' + e.message); return send(q, s, 500, 'text/plain; charset=utf-8', 'galat perakitan: ' + e.message); }
});
server.on('error', e => {
  if (e.code === 'EADDRINUSE') { log('Port ' + PORT + ' sudah dipakai (server pratinjau mungkin sudah berjalan). Tidak memulai yang kedua.'); process.exit(0); }
  throw e;
});

readInfo().then(() => server.listen(PORT, HOST, () => {
  log('Sasis Design (pratinjau dev) berjalan di http://localhost:' + PORT + '  [' + info.branch + '@' + info.sha + ']');
  if (PULL > 0) { log('Tarik otomatis dari GitHub tiap ' + PULL + ' detik.'); pull(); setInterval(pull, Math.max(10, PULL) * 1000).unref(); }
}));
