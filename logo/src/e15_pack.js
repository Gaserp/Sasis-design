/* ================= Paket ekspor: ZIP, ICO, PDF vektor, media sosial, brand kit ================= */
LG.utf8 = s => new TextEncoder().encode(String(s));
LG.cat = arrs => { let n = 0; arrs.forEach(a => n += a.length); const o = new Uint8Array(n); let p = 0; arrs.forEach(a => { o.set(a, p); p += a.length; }); return o; };
LG.crc32 = (() => { let T = null; return u8 => { if (!T) { T = new Uint32Array(256); for (let n = 0; n < 256; n++) { let k = n; for (let j = 0; j < 8; j++) k = k & 1 ? 0xEDB88320 ^ (k >>> 1) : k >>> 1; T[n] = k >>> 0; } } let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = T[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }; })();
LG.w16 = (a, v) => a.push(v & 255, (v >> 8) & 255); LG.w32 = (a, v) => a.push(v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255);
/* ZIP tanpa kompresi (PNG/JPEG sudah terkompresi); nama UTF-8. files: [{n, d: Uint8Array|string}] -> Blob */
LG.zip = files => {
  const now = new Date(), dt = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)) & 0xFFFF, dd = (((Math.max(1980, now.getFullYear()) - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xFFFF;
  const parts = [], cen = []; let off = 0, w16 = LG.w16, w32 = LG.w32;
  for (const f of files) {
    const nm = LG.utf8(f.n), d = typeof f.d === 'string' ? LG.utf8(f.d) : f.d, crc = LG.crc32(d), h = [];
    w32(h, 0x04034b50); w16(h, 20); w16(h, 0x0800); w16(h, 0); w16(h, dt); w16(h, dd); w32(h, crc); w32(h, d.length); w32(h, d.length); w16(h, nm.length); w16(h, 0);
    parts.push(new Uint8Array(h), nm, d);
    const c = []; w32(c, 0x02014b50); w16(c, 20); w16(c, 20); w16(c, 0x0800); w16(c, 0); w16(c, dt); w16(c, dd); w32(c, crc); w32(c, d.length); w32(c, d.length); w16(c, nm.length); w16(c, 0); w16(c, 0); w16(c, 0); w16(c, 0); w32(c, 0); w32(c, off);
    cen.push(new Uint8Array(c), nm); off += h.length + nm.length + d.length;
  }
  let cl = 0; cen.forEach(x => cl += x.length); const e = []; w32(e, 0x06054b50); w16(e, 0); w16(e, 0); w16(e, files.length); w16(e, files.length); w32(e, cl); w32(e, off); w16(e, 0);
  return new Blob(parts.concat(cen, [new Uint8Array(e)]), { type: 'application/zip' });
};
/* ICO berisi PNG: list [{s, d: Uint8Array(png)}] */
LG.ico = list => {
  const n = list.length, w32 = LG.w32, h = [0, 0, 1, 0, n & 255, n >> 8], dir = []; let off = 6 + 16 * n;
  list.forEach(x => { dir.push(x.s >= 256 ? 0 : x.s, x.s >= 256 ? 0 : x.s, 0, 0, 1, 0, 32, 0); w32(dir, x.d.length); w32(dir, off); off += x.d.length; });
  return LG.cat([new Uint8Array(h.concat(dir))].concat(list.map(x => x.d)));
};
LG.b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
LG.dataBytes = du => { const b = atob(String(du).split(',')[1] || ''), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
LG.canvasBytes = (cv, type, q) => new Promise((res, rej) => cv.toBlob(b => b ? b.arrayBuffer().then(a => res(new Uint8Array(a)), rej) : rej(new Error('Gagal membuat gambar')), type || 'image/png', q));
LG.cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
/* SVG -> canvas (ukuran target; atribut width/height root disesuaikan agar tetap tajam) */
LG.svgCanvas = (svg, w, h) => new Promise((res, rej) => {
  const s = svg.replace(/<svg\b([^>]*)>/, (m, a) => '<svg' + a.replace(/\swidth="[^"]*"/, '').replace(/\sheight="[^"]*"/, '') + ` width="${w}" height="${h}">`), u = URL.createObjectURL(new Blob([s], { type: 'image/svg+xml;charset=utf-8' })), im = new Image();
  im.onload = () => { try { const c = LG.cv(w, h), g = c.getContext('2d'); g.drawImage(im, 0, 0, w, h); URL.revokeObjectURL(u); res(c); } catch (e) { URL.revokeObjectURL(u); rej(e); } };
  im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('SVG tidak dapat dirender')); }; im.src = u;
});
LG.download = (name, blob) => { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; a.style.display = 'none'; document.body.appendChild(a); a.click(); setTimeout(() => { a.remove(); URL.revokeObjectURL(u); }, 4000); };
LG.slug = br => (LG.words(br.name).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'brand');

/* ---------- PDF (vektor untuk logo, JPEG untuk papan) ---------- */
LG.pdf = (pages, title) => {
  const E = LG.utf8, out = [], xr = []; let len = 0, n = 2;
  const put = x => { const b = typeof x === 'string' ? E(x) : x; out.push(b); len += b.length; };
  const begin = i => { xr[i] = len; put(i + ' 0 obj\n'); }, end = () => put('\nendobj\n');
  const stream = (dict, data) => { const b = typeof data === 'string' ? E(data) : data; put('<< ' + dict + ' /Length ' + b.length + ' >>\nstream\n'); put(b); put('\nendstream'); };
  put('%PDF-1.4\n'); put(new Uint8Array([37, 226, 227, 207, 211, 10]));
  const ids = pages.map(p => { const o = { page: ++n, cont: ++n, imgs: (p.imgs || []).map(() => ++n) }; return o; }), info = ++n;
  begin(1); put('<< /Type /Catalog /Pages 2 0 R >>'); end();
  begin(2); put('<< /Type /Pages /Kids [' + ids.map(o => o.page + ' 0 R').join(' ') + '] /Count ' + pages.length + ' >>'); end();
  pages.forEach((p, i) => {
    const o = ids[i], gs = p.gs || [];
    begin(o.page); put('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + +p.w.toFixed(2) + ' ' + +p.h.toFixed(2) + '] /Contents ' + o.cont + ' 0 R /Resources << ' + (p.imgs && p.imgs.length ? '/XObject << ' + p.imgs.map((m, k) => '/' + m.name + ' ' + o.imgs[k] + ' 0 R').join(' ') + ' >> ' : '') + (gs.length ? '/ExtGState << ' + gs.map((a, k) => '/G' + k + ' << /ca ' + a + ' /CA ' + a + ' >>').join(' ') + ' >> ' : '') + '>> >>'); end();
    begin(o.cont); stream('', p.ops); end();
    (p.imgs || []).forEach((m, k) => { begin(o.imgs[k]); stream('/Type /XObject /Subtype /Image /Width ' + m.w + ' /Height ' + m.h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode', m.jpg); end(); });
  });
  const t16 = 'FEFF' + Array.from(String(title || 'Brand')).map(c => c.charCodeAt(0).toString(16).padStart(4, '0')).join('');
  begin(info); put('<< /Title <' + t16 + '> /Producer (Sasis Design) /Creator (Sasis Design) >>'); end();
  const xo = len; put('xref\n0 ' + (info + 1) + '\n0000000000 65535 f \n'); for (let i = 1; i <= info; i++) put(String(xr[i]).padStart(10, '0') + ' 00000 n \n');
  put('trailer\n<< /Size ' + (info + 1) + ' /Root 1 0 R /Info ' + info + ' 0 R >>\nstartxref\n' + xo + '\n%%EOF\n');
  return new Blob(out, { type: 'application/pdf' });
};
/* satu halaman PDF vektor dari skema logo */
LG.pdfLogo = (sc, o) => {
  o = o || {}; const map = LG.vmap(sc.col, o.v || 'full', o.bg), b = LG.sceneBounds(sc), bw0 = b[2] - b[0], bh0 = b[3] - b[1], pad = Math.max(bw0, bh0) * 0.08, bw = bw0 + 2 * pad, bh = bh0 + 2 * pad, s = (o.size || 480) / Math.max(bw, bh), w = bw * s, h = bh * s;
  const f = v => (+v.toFixed(3)).toString(), rg = hx => LG.rgb(hx).map(x => f(x / 255)).join(' '), gs = []; let ops = '';
  if (o.page) ops += rg(o.page) + ' rg 0 0 ' + f(w) + ' ' + f(h) + ' re f\n';
  ops += 'q ' + [s, 0, 0, -s, s * (pad - b[0]), h - s * pad + s * b[1]].map(f).join(' ') + ' cm\n';
  const path = cm => { let t = '', cx = 0, cy = 0, sx = 0, sy = 0; for (const c of cm) { const k = c[0]; if (k === 'M') { t += f(c[1]) + ' ' + f(c[2]) + ' m '; cx = sx = c[1]; cy = sy = c[2]; } else if (k === 'L') { t += f(c[1]) + ' ' + f(c[2]) + ' l '; cx = c[1]; cy = c[2]; } else if (k === 'Q') { t += [cx + 2 / 3 * (c[1] - cx), cy + 2 / 3 * (c[2] - cy), c[3] + 2 / 3 * (c[1] - c[3]), c[4] + 2 / 3 * (c[2] - c[4]), c[3], c[4]].map(f).join(' ') + ' c '; cx = c[3]; cy = c[4]; } else if (k === 'C') { t += c.slice(1).map(f).join(' ') + ' c '; cx = c[5]; cy = c[6]; } else if (k === 'Z') { t += 'h '; cx = sx; cy = sy; } } return t; };
  for (const p of sc.parts) {
    ops += 'q ' + p.m.map(f).join(' ') + ' cm\n';
    for (const L of p.items) {
      const col = LG.fillOf(L, map), al = L.op != null && L.op < 1 ? +L.op.toFixed(3) : 1; let g = ''; if (al < 1) { let i = gs.indexOf(al); if (i < 0) { gs.push(al); i = gs.length - 1; } g = '/G' + i + ' gs '; }
      if (L.t === 's') ops += 'q ' + g + rg(col) + ' RG ' + f(+L.sw) + ' w ' + ({ butt: 0, round: 1, square: 2 }[L.cap || 'round']) + ' J ' + ({ miter: 0, round: 1, bevel: 2 }[L.join || 'round']) + ' j ' + path(L.cm) + 'S Q\n';
      else ops += 'q ' + g + rg(col) + ' rg ' + path(L.cm) + (L.rule === 'evenodd' ? 'f*' : 'f') + ' Q\n';
    }
    ops += 'Q\n';
  }
  ops += 'Q\n'; return { w, h, ops, gs };
};
/* papan (JPEG) -> PDF 1 halaman */
LG.pdfImage = (jpg, pw, ph, title, pageW) => { const w = pageW || 842, h = w * ph / pw; return LG.pdf([{ w, h, ops: 'q ' + w + ' 0 0 ' + h + ' 0 0 cm /Im0 Do Q', imgs: [{ name: 'Im0', w: pw, h: ph, jpg }] }], title); };

/* ---------- gambar media sosial ---------- */
LG.SOCIAL = { avatar: [1080, 1080, 'Foto profil (semua platform)'], linkedin: [1584, 396, 'Sampul LinkedIn'], x: [1500, 500, 'Header X / Twitter'], facebook: [1640, 624, 'Sampul Facebook'], youtube: [2560, 1440, 'Banner YouTube'], og: [1200, 630, 'Gambar bagikan (Open Graph)'], story: [1080, 1920, 'Story Instagram / TikTok'] };
LG.fitDraw = (g, sc, x, y, w, h, o) => { const b = LG.sceneBounds(sc), bw = b[2] - b[0], bh = b[3] - b[1], k = Math.min(w / bw, h / bh); LG.draw(g, sc, o || {}, [k, 0, 0, k, x + (w - bw * k) / 2 - b[0] * k, y + (h - bh * k) / 2 - b[1] * k]); };
LG.social = (A, kind) => {
  const d = LG.SOCIAL[kind], w = d[0], h = d[1], P = A.pal, c = LG.cv(w, h), g = c.getContext('2d'), dk = LG.tone(P.p, -0.14), onP = LG.on(P.p, '#ffffff', '#101216'), v = onP === '#ffffff' ? 'light' : 'black';
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, P.p); gr.addColorStop(1, dk); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (kind !== 'avatar') { const ws = h > w * 0.8 ? w * 1.15 : h * 2.1; LG.fitDraw(g, A.m, (h > w * 0.8 ? w * 0.5 : w * 0.9) - ws / 2, (h > w * 0.8 ? h * 0.86 : h / 2) - ws / 2, ws, ws, { v, alpha: 0.1 }); }
  if (kind === 'avatar') LG.fitDraw(g, A.m, w * 0.22, h * 0.22, w * 0.56, h * 0.56, { v });
  else if (kind === 'story') LG.fitDraw(g, A.v, w * 0.18, h * 0.36, w * 0.64, h * 0.28, { v });
  else if (kind === 'linkedin') LG.fitDraw(g, A.h, w * 0.30, h * 0.2, w * 0.46, h * 0.6, { v });
  else if (kind === 'youtube') LG.fitDraw(g, A.h, w * 0.5 - 520, h * 0.5 - 170, 1040, 340, { v });
  else if (kind === 'og') LG.fitDraw(g, A.h, w * 0.14, h * 0.5 - 130, w * 0.72, 260, { v });
  else LG.fitDraw(g, A.h, w * 0.5 - w * 0.2, h * 0.2, w * 0.4, h * 0.6, { v });
  return c;
};

/* ---------- berkas pedoman ---------- */
LG.colorRows = (sp, br) => { const P = sp.pal, mk = (n, id, hx) => ({ nama: n, id, hex: String(hx).toUpperCase(), rgb: LG.rgb(hx), cmyk: LG.cmyk(hx) }); return [mk('Primer', 'primary', P.p), mk('Sekunder', 'secondary', P.s || P.p), mk('Aksen', 'accent', P.a || P.p), mk('Tinta', 'ink', P.i || '#101216'), mk('Tint', 'tint', LG.mix(P.p, '#ffffff', 0.88)), mk('Netral', 'neutral', '#f2f3f5')]; };
LG.fontRows = sp => { const nm = id => (LGF[id] || [id])[0]; return { heading: { family: nm(sp.f[0]), weight: sp.f[1], id: sp.f[0] }, body: { family: nm(sp.f[2]), weight: sp.f[3], id: sp.f[2] } }; };
LG.guideJson = (sp, br, extra) => { const fn = LG.fontRows(sp); return JSON.stringify(Object.assign({ brand: br.name, tagline: br.tagline || '', industry: (LG.IND[br.industry] || {}).n || br.industry || '', warna: LG.colorRows(sp, br), tipografi: fn, ukuranMinimum: { cetak: '30 mm (horizontal), 10 mm (simbol)', layar: '96 px (horizontal), 24 px (simbol)' }, areaAman: 'Sisakan ruang kosong selebar tinggi simbol (x) di sekeliling logo', dibuat: new Date().toISOString().slice(0, 10), generator: 'Sasis Design — Logo & Brand Studio' }, extra || {}), null, 2); };
LG.brandCss = (sp, br) => { const fn = LG.fontRows(sp), cs = LG.colorRows(sp, br), q = f => f.family.replace(/ /g, '+') + ':wght@' + f.weight; return `/* ${br.name} — variabel brand */\n/* Font gratis (Google Fonts, lisensi OFL): */\n@import url('https://fonts.googleapis.com/css2?family=${q(fn.heading)}&family=${q(fn.body)}&display=swap');\n\n:root {\n${cs.map(c => `  --brand-${c.id}: ${c.hex};`).join('\n')}\n  --font-heading: '${fn.heading.family}', system-ui, sans-serif;\n  --font-body: '${fn.body.family}', system-ui, sans-serif;\n}\n`; };
LG.readme = (sp, br, parts) => {
  const fn = LG.fontRows(sp), cs = LG.colorRows(sp, br);
  return `${br.name.toUpperCase()} — PAKET IDENTITAS VISUAL\n${'='.repeat(40)}\nDibuat dengan Sasis Design (Logo & Brand Studio) · ${new Date().toISOString().slice(0, 10)}\n\nISI PAKET\n` + parts.map(p => ' • ' + p).join('\n') + `\n\nWARNA\n` + cs.map(c => ` • ${c.nama.padEnd(9)} ${c.hex}   RGB ${c.rgb.join(' ')}   CMYK ${c.cmyk.join(' ')}`).join('\n') + `\n\nTIPOGRAFI\n • Judul / wordmark : ${fn.heading.family} (${fn.heading.weight})\n • Teks isi        : ${fn.body.family} (${fn.body.weight})\n   Keduanya tersedia gratis di Google Fonts (lisensi SIL OFL, boleh dipakai komersial).\n\nCARA PAKAI\n • Web / media sosial : pakai berkas PNG atau SVG. SVG selalu tajam di ukuran berapa pun.\n • Cetak (kartu, spanduk, kemasan) : berikan PDF vektor atau SVG ke percetakan.\n • Latar gelap : pakai varian "-white" atau "-dark".\n • Satu warna (stempel, emboss, bordir) : pakai varian "-black".\n • Favicon : salin isi head-snippet.html ke <head> situs, lalu unggah semua berkas folder icon/.\n\nAREA AMAN & UKURAN MINIMUM\n • Sisakan ruang kosong minimal setinggi simbol di sekeliling logo.\n • Ukuran minimum logo horizontal: 96 px di layar / 30 mm di cetak. Simbol saja: 24 px / 10 mm.\n\nJANGAN\n • Jangan diregangkan, diputar, diganti warna, atau diberi efek (bayangan, glow).\n • Jangan menaruh logo di latar yang kontrasnya rendah.\n\nCATATAN HUKUM\n Konsep ini dibuat otomatis. Sebelum dipakai resmi (merek dagang), lakukan pengecekan kemiripan di PDKI (pdki-indonesia.dgip.go.id).\n`;
};

/* ---------- kit logo (SVG + PNG + PDF) ---------- */
LG.logoSet = A => {
  const hasTg = !!(A.br.tagline && A.spec.tg !== false), set = [['horizontal', A.hn], ['vertical', A.vn], ['wordmark', A.w], ['symbol', A.m]];
  if (hasTg) { set.splice(1, 0, ['horizontal-tagline', A.h]); set.splice(3, 0, ['vertical-tagline', A.v]); }
  if (A.e) set.push(['emblem', A.e]); return set;
};
LG.VARIANTS = [['', 'full', 'Warna'], ['-black', 'black', 'Hitam'], ['-white', 'light', 'Putih'], ['-dark', 'dark', 'Untuk latar gelap']];
LG.logoFiles = async (A, o) => {
  o = o || {}; const files = [], slug = LG.slug(A.br), br = A.br, R = o.px || 2000, prog = o.onProgress || (() => 0), set = LG.logoSet(A); let i = 0; const tot = set.length * LG.VARIANTS.length;
  for (const [nm, sc0] of set) {
    const sc = sc0; for (const [suf, v, lab] of LG.VARIANTS) {
      const op = { v, title: br.name + ' — ' + nm + ' (' + lab + ')', pad: nm === 'emblem' ? 6 : 0 }; if (v === 'dark') { op.bg = '#0b0d12'; op.nofill = true; }
      files.push({ n: 'logo/svg/' + slug + '-' + nm + suf + '.svg', d: LG.svg(sc, op) });
      const k = R / Math.max(sc.W, sc.H), cv = LG.toCanvas(sc, Math.round(sc.W * k), Math.round(sc.H * k), { v, crop: false, }); files.push({ n: 'logo/png/' + slug + '-' + nm + suf + '.png', d: await LG.canvasBytes(cv) });
      prog(++i / tot);
    }
  }
  for (const [nm, sc] of set.filter(x => /^(horizontal|vertical|symbol)$/.test(x[0]))) { const a = LG.pdfLogo(sc, { v: 'full' }), b = LG.pdfLogo(sc, { v: 'black' }); files.push({ n: 'logo/pdf/' + slug + '-' + nm + '.pdf', d: new Uint8Array(await LG.pdf([a], br.name + ' — ' + nm).arrayBuffer()) }); files.push({ n: 'logo/pdf/' + slug + '-' + nm + '-black.pdf', d: new Uint8Array(await LG.pdf([b], br.name + ' — ' + nm + ' hitam').arrayBuffer()) }); }
  return files;
};
LG.iconFiles = async (sp, br, A) => {
  const files = [], sq = LG.appIcon(sp, br, { sq: true }), rd = A.app, pn = async (sc, s) => LG.canvasBytes(LG.toCanvas(sc, s, s, { crop: false }));
  files.push({ n: 'icon/app-icon.svg', d: LG.svg(rd, { crop: false, title: br.name + ' — ikon aplikasi' }) }); files.push({ n: 'icon/app-icon-square.svg', d: LG.svg(sq, { crop: false, title: br.name + ' — ikon aplikasi (kotak)' }) });
  for (const s of [1024, 512]) files.push({ n: 'icon/app-icon-rounded-' + s + '.png', d: await pn(rd, s) });
  for (const s of [1024, 512, 192, 180, 152, 120]) files.push({ n: 'icon/app-icon-square-' + s + '.png', d: await pn(sq, s) });
  const p16 = await pn(rd, 16), p32 = await pn(rd, 32), p48 = await pn(rd, 48), p64 = await pn(rd, 64);
  files.push({ n: 'icon/favicon.ico', d: LG.ico([{ s: 16, d: p16 }, { s: 32, d: p32 }, { s: 48, d: p48 }]) }); files.push({ n: 'icon/favicon.svg', d: LG.svg(rd, { crop: false, title: br.name }) });
  files.push({ n: 'icon/favicon-16.png', d: p16 }); files.push({ n: 'icon/favicon-32.png', d: p32 }); files.push({ n: 'icon/favicon-64.png', d: p64 });
  files.push({ n: 'icon/apple-touch-icon.png', d: await pn(sq, 180) }); files.push({ n: 'icon/icon-192.png', d: await pn(sq, 192) }); files.push({ n: 'icon/icon-512.png', d: await pn(sq, 512) });
  files.push({ n: 'icon/site.webmanifest', d: JSON.stringify({ name: br.name, short_name: LG.words(br.name).split(' ')[0], icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }], theme_color: sp.pal.p, background_color: '#ffffff', display: 'standalone' }, null, 2) });
  files.push({ n: 'icon/head-snippet.html', d: `<!-- Tempel di <head> situs Anda -->\n<link rel="icon" href="/favicon.ico" sizes="48x48">\n<link rel="icon" href="/favicon.svg" type="image/svg+xml">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n<link rel="manifest" href="/site.webmanifest">\n<meta name="theme-color" content="${sp.pal.p}">\n` });
  return files;
};
LG.socialFiles = async (A, br) => { const files = []; for (const k of Object.keys(LG.SOCIAL)) { const d = LG.SOCIAL[k]; files.push({ n: 'media-sosial/' + LG.slug(A.br) + '-' + k + '-' + d[0] + 'x' + d[1] + '.png', d: await LG.canvasBytes(LG.social(A, k)) }); } return files; };
/* papan -> PNG & PDF */
LG.boardFiles = async (sp, br, A, shots, o) => {
  o = o || {}; const svg = LG.board(sp, br, A, { shots: shots || {} }), m = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/), W = +m[1], H = +m[2], k = (o.px || 2400) / W, cv = await LG.svgCanvas(svg, Math.round(W * k), Math.round(H * k)), png = await LG.canvasBytes(cv), jpg = await LG.canvasBytes(cv, 'image/jpeg', 0.92);
  const files = [{ n: 'brand-board/' + LG.slug(A.br) + '-brand-board.svg', d: svg }, { n: 'brand-board/' + LG.slug(A.br) + '-brand-board.png', d: png }, { n: 'brand-board/' + LG.slug(A.br) + '-brand-guidelines.pdf', d: new Uint8Array(await LG.pdfImage(jpg, cv.width, cv.height, br.name + ' — Pedoman Identitas Visual', 842).arrayBuffer()) }];
  return { files, canvas: cv };
};
/* jpeg kecil dari canvas utk papan */
LG.shotURL = (cv, w) => { const k = Math.min(1, w / cv.width), c = LG.cv(cv.width * k, cv.height * k); c.getContext('2d').drawImage(cv, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.88); };

/* ---------- paket lengkap ----------
   o: { logo, icon, social, board, guide, mockup (bool), mockupIds[], shots{id:dataURL}, mockupPx:[w,h], mockupN, vars{id:{...}}, onProgress(frac,label), spec JSON ikut } */
LG.pack = async (sp, br, o) => {
  o = o || {}; const on = k => o[k] !== false, prog = o.onProgress || (() => 0), files = [], parts = [], slug = LG.slug(br);
  await LG.loadAll(LG.need2(sp)).catch(() => 0); const A = G3.assets(sp, br); let shots = o.shots || null;
  const act = [['logo', 22], ['icon', 8], ['social', 10], ['mockup', 40], ['board', 12], ['guide', 2]].filter(x => x[0] === 'mockup' ? o.mockup : on(x[0])), tot = act.reduce((t, x) => t + x[1], 0) || 1; let done = 0;
  const run = async (k, lab, fn) => { const w = act.find(x => x[0] === k)[1] / tot, s0 = done; prog(s0, lab); await fn(f => prog(Math.min(0.99, s0 + w * Math.max(0, Math.min(1, f))), lab)); done = s0 + w; };
  if (on('logo')) await run('logo', 'Logo (SVG, PNG, PDF)…', async pg => { files.push(...await LG.logoFiles(A, { onProgress: pg })); parts.push('logo/ — SVG, PNG (transparan, 2000 px) dan PDF vektor: horizontal, vertikal, wordmark, simbol, emblem × warna / hitam / putih / latar gelap'); });
  if (on('icon')) await run('icon', 'Ikon aplikasi & favicon…', async pg => { files.push(...await LG.iconFiles(sp, br, A)); parts.push('icon/ — ikon aplikasi (1024–120 px), favicon.ico/svg, apple-touch-icon, manifest, head-snippet.html'); });
  if (on('social')) await run('social', 'Gambar media sosial…', async pg => { files.push(...await LG.socialFiles(A, br)); parts.push('media-sosial/ — foto profil, sampul LinkedIn/X/Facebook, banner YouTube, gambar Open Graph, story'); });
  if (o.mockup) await run('mockup', 'Mockup 3D…', async pg => {
    const ids = o.mockupIds || G3.SCENES.map(s => s.id), px = o.mockupPx || [1920, 1280], N = o.mockupN || 48; shots = shots || {}; let i = 0;
    for (const id of ids) {
      const def = G3.sceneById(id); if (!def) continue; const cv = await LG.render3D(A, id, (o.vars && o.vars[id]) || {}, null, px[0], px[1], N, f => pg((i + f) / ids.length)); files.push({ n: 'mockup-3d/' + slug + '-' + id + '.jpg', d: await LG.canvasBytes(cv, 'image/jpeg', 0.93) }); if (['cards', 'mug', 'box', 'phone'].includes(id)) shots[id] = LG.shotURL(cv, 1000); i++; pg(i / ids.length);
    }
    parts.push('mockup-3d/ — ' + i + ' mockup 3D fotorealistis (JPG ' + px[0] + '×' + px[1] + ')');
  });
  if (on('board')) await run('board', 'Brand board & pedoman PDF…', async pg => { const r = await LG.boardFiles(sp, br, A, shots); files.push(...r.files); parts.push('brand-board/ — papan identitas (SVG, PNG) & pedoman PDF'); });
  if (on('guide')) await run('guide', 'Pedoman…', async pg => { files.push({ n: 'pedoman/brand-guidelines.json', d: LG.guideJson(sp, br) }); files.push({ n: 'pedoman/brand.css', d: LG.brandCss(sp, br) }); files.push({ n: 'pedoman/warna.txt', d: LG.colorRows(sp, br).map(c => `${c.nama}\t${c.hex}\tRGB ${c.rgb.join(',')}\tCMYK ${c.cmyk.join(',')}`).join('\n') + '\n' }); parts.push('pedoman/ — brand-guidelines.json, brand.css (variabel warna & font), warna.txt'); });
  files.push({ n: 'konsep-sasis.json', d: JSON.stringify({ brief: br, spec: sp }, null, 1) }); parts.push('konsep-sasis.json — konsep ini (buka kembali di Sasis Design)');
  files.unshift({ n: 'BACA-SAYA.txt', d: LG.readme(sp, br, parts) });
  const root = slug + '-brand-kit/'; files.forEach(f => f.n = root + f.n); const blob = LG.zip(files); prog(1, 'Selesai'); return { blob, name: slug + '-brand-kit.zip', count: files.length, files: files.map(f => f.n), A };
};
