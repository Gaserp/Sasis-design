'use strict';
/* Uji asap server pratinjau + perakit situs. Tanpa dependensi: `npm test` (Node 18+). */
const http = require('http'), net = require('net'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { spawn, execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const site = require('../tools/site.js');

let fail = 0;
const ok = (c, m) => { console.log((c ? '  ok   ' : '  GAGAL ') + m); if (!c) fail++; };
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const free = () => new Promise(r => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });
const req = (port, method, p) => new Promise((res, rej) => { const q = http.request({ host: '127.0.0.1', port, method, path: p }, s => { const c = []; s.on('data', d => c.push(d)); s.on('end', () => res({ code: s.statusCode, h: s.headers, body: Buffer.concat(c) })); }); q.on('error', rej); q.end(); });
const wait = async (port) => { for (let i = 0; i < 60; i++) { try { const r = await req(port, 'GET', '/healthz'); if (r.code === 200) return; } catch (e) { } await new Promise(r => setTimeout(r, 100)); } throw new Error('server tidak naik'); };

(async () => {
  console.log('perakit situs vs build bawaan');
  execFileSync('node', [path.join(ROOT, 'tools/bundle.js')], { cwd: ROOT, stdio: 'pipe' });
  execFileSync('node', [path.join(ROOT, 'tools/mk_readable.js')], { cwd: ROOT, stdio: 'pipe' });
  const lgPlug = site.PLUGINS.find(p => p.ns === 'LG');
  ok(sha(site.bundle(lgPlug)) === sha(fs.readFileSync(path.join(ROOT, 'build/lg.js'))), 'bundle LG identik dengan tools/bundle.js');
  ok(sha(site.index({ src: p => p.url.slice(1) })) === sha(fs.readFileSync(path.join(ROOT, 'dist/index.html'))), 'index.html identik dengan tools/mk_readable.js');
  for (const p of site.active()) { try { new Function(site.bundle(p)); ok(true, 'sintaks ' + p.ns + ' valid'); } catch (e) { ok(false, 'sintaks ' + p.ns + ': ' + e.message); } }

  console.log('server pratinjau');
  const port = await free(), srv = spawn('node', [path.join(ROOT, 'tools/serve.js'), '--port=' + port, '--host=127.0.0.1'], { cwd: ROOT, stdio: 'pipe' });
  let out = ''; srv.stdout.on('data', d => out += d); srv.stderr.on('data', d => out += d);
  try {
    await wait(port);
    let r = await req(port, 'GET', '/healthz'); const hz = JSON.parse(r.body.toString());
    ok(r.code === 200 && hz.ok === true && typeof hz.sha === 'string', '/healthz ok (' + hz.branch + '@' + hz.sha + ')');
    r = await req(port, 'GET', '/'); const html = r.body.toString('utf8');
    ok(r.code === 200 && /^text\/html/.test(r.h['content-type']), '/ -> 200 text/html');
    ok(/<script defer src="\/lg\.js\?v=[0-9a-f]{12}"><\/script>/.test(html), '/ memuat /lg.js?v=<hash>');
    ok(html.includes('id="devBadge"') && html.includes('DEV · '), '/ memuat lencana DEV');
    ok(r.h['cache-control'] === 'no-store' && /noindex/.test(r.h['x-robots-tag'] || ''), 'header no-store + noindex');
    ok(html.indexOf('window.__lgHold') > -1 && html.indexOf('window.__lgHold') < html.indexOf('/lg.js?v='), 'pra-skrip Logo ada sebelum lg.js');
    r = await req(port, 'GET', '/lg.js');
    ok(r.code === 200 && /javascript/.test(r.h['content-type']) && sha(r.body) === sha(fs.readFileSync(path.join(ROOT, 'build/lg.js'))), '/lg.js identik dengan hasil bundle');
    for (const p of site.active().filter(p => p.ns !== 'LG')) { r = await req(port, 'GET', p.url); ok(r.code === 200 && r.body.length > 1000, p.url + ' dilayani (' + r.body.length + ' B)'); }
    for (const p of ['/.git/config', '/db/schema.sql', '/app/base.html', '/package.json', '/%2e%2e/package.json', '/..%2f..%2fetc/passwd', '/tools/serve.js', '/docs/CADANGAN.md']) { r = await req(port, 'GET', p); ok(r.code === 404 || r.code === 400, 'tertutup: ' + p + ' -> ' + r.code); }
    r = await req(port, 'HEAD', '/'); ok(r.code === 200 && r.body.length === 0, 'HEAD / -> 200 tanpa isi');
    r = await req(port, 'POST', '/'); ok(r.code === 405, 'POST / -> 405');
    r = await req(port, 'GET', '/robots.txt'); ok(r.code === 200 && /Disallow: \//.test(r.body.toString()), '/robots.txt melarang indeks');
    const dup = spawn('node', [path.join(ROOT, 'tools/serve.js'), '--port=' + port, '--host=127.0.0.1'], { cwd: ROOT, stdio: 'pipe' });
    const code = await new Promise(res => { const t = setTimeout(() => { dup.kill(); res('hidup'); }, 4000); dup.on('exit', c => { clearTimeout(t); res(c); }); });
    ok(code === 0, 'server kedua di port yang sama berhenti dengan tenang (kode ' + code + ')');
  } catch (e) { ok(false, 'galat uji: ' + e.message + '\n' + out); }
  finally { srv.kill(); }
  console.log(fail ? '\n' + fail + ' uji GAGAL' : '\nsemua uji lulus');
  process.exit(fail ? 1 : 0);
})();
