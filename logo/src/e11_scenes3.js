/* ================= Adegan 3D: ponsel, laptop, signage 3D, cup ================= */
G3.rrShape = (T, w, h, r) => { const s = new T.Shape(), x = -w / 2, y = -h / 2, P = Math.PI; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -P / 2, 0, false); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, P / 2, false); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, P / 2, P, false); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, P, P * 1.5, false); return s; };
G3.rrPlane = (T, w, h, r, tex, mat, z) => { const g = new T.ShapeGeometry(G3.rrShape(T, w, h, r), 24), m = new T.Mesh(g, mat); if (tex) { tex.wrapS = tex.wrapT = T.ClampToEdgeWrapping; tex.repeat.set(1 / w, 1 / h); tex.offset.set(0.5, 0.5); } m.position.z = z || 0; return m; };
G3.emit = (T, c, gain) => { const t = G3.M.tex(T, c); return new T.MeshBasicMaterial({ map: t, color: new T.Color(gain || 1.4, gain || 1.4, gain || 1.4), toneMapped: false }); };
G3.glassTop = T => new T.MeshPhysicalMaterial({ color: 0x000000, roughness: 0.05, metalness: 0, blending: T.AdditiveBlending, transparent: true, depthWrite: false, envMapIntensity: 0.8, clearcoat: 1, clearcoatRoughness: 0.03 });

/* ----- ikon vektor kecil untuk UI ----- */
G3.glyph = (x, k, cx, cy, s, col) => {
  x.save(); x.translate(cx, cy); x.scale(s / 24, s / 24); x.fillStyle = col; x.strokeStyle = col; x.lineWidth = 2; x.lineJoin = 'round'; x.lineCap = 'round';
  if (k === 'box') { x.beginPath(); x.moveTo(0, -10); x.lineTo(9, -5); x.lineTo(9, 5); x.lineTo(0, 10); x.lineTo(-9, 5); x.lineTo(-9, -5); x.closePath(); x.stroke(); x.beginPath(); x.moveTo(-9, -5); x.lineTo(0, 0); x.lineTo(9, -5); x.moveTo(0, 0); x.lineTo(0, 10); x.stroke(); }
  else if (k === 'truck') { x.beginPath(); x.rect(-11, -7, 14, 11); x.stroke(); x.beginPath(); x.moveTo(3, -3); x.lineTo(8, -3); x.lineTo(11, 1); x.lineTo(11, 4); x.lineTo(3, 4); x.stroke(); x.beginPath(); x.arc(-5, 6, 2.2, 0, 7); x.fill(); x.beginPath(); x.arc(7, 6, 2.2, 0, 7); x.fill(); }
  else if (k === 'pin') { x.beginPath(); x.moveTo(0, 11); x.bezierCurveTo(-10, 0, -9, -10, 0, -10); x.bezierCurveTo(9, -10, 10, 0, 0, 11); x.closePath(); x.stroke(); x.beginPath(); x.arc(0, -2, 3, 0, 7); x.stroke(); }
  else if (k === 'chart') { x.beginPath(); x.moveTo(-9, 9); x.lineTo(-9, 1); x.moveTo(-3, 9); x.lineTo(-3, -4); x.moveTo(3, 9); x.lineTo(3, -1); x.moveTo(9, 9); x.lineTo(9, -9); x.stroke(); }
  else if (k === 'home') { x.beginPath(); x.moveTo(-10, 0); x.lineTo(0, -9); x.lineTo(10, 0); x.moveTo(-7, -2); x.lineTo(-7, 9); x.lineTo(7, 9); x.lineTo(7, -2); x.stroke(); }
  else if (k === 'list') { x.beginPath(); x.moveTo(-9, -6); x.lineTo(9, -6); x.moveTo(-9, 0); x.lineTo(9, 0); x.moveTo(-9, 6); x.lineTo(4, 6); x.stroke(); }
  else if (k === 'user') { x.beginPath(); x.arc(0, -4, 4.5, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 11, 9, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); }
  else if (k === 'bell') { x.beginPath(); x.moveTo(-7, 5); x.bezierCurveTo(-7, -8, 7, -8, 7, 5); x.lineTo(-7, 5); x.moveTo(-2, 9); x.lineTo(2, 9); x.stroke(); }
  x.restore();
};
G3.txtW = (A, str, size, o) => { const f = (o && o.head) ? A.fh : ((o && o.bold) ? A.fh7 : A.fb); return LG.text(f || A.fb || A.fh, str, size, { track: (o && o.track) || 0 }).w; };
G3.wrapTxt = (A, x, str, X, Y, size, col, maxW, lh, o) => { const words = String(str).split(' '); let line = '', yy = Y; for (const w of words) { const t = line ? line + ' ' + w : w; if (G3.txtW(A, t, size, o) > maxW && line) { G3.txtc(A, x, line, X, yy, size, col, o); line = w; yy += lh; } else line = t; } if (line) G3.txtc(A, x, line, X, yy, size, col, o); return yy + lh; };
G3.shadowBox = (x, X, Y, W, H, R, fill, blur, oy, a) => { x.save(); x.shadowColor = 'rgba(18,24,40,' + (a == null ? 0.16 : a) + ')'; x.shadowBlur = blur; x.shadowOffsetY = oy; x.fillStyle = fill; G3.rr(x, X, Y, W, H, R); x.fill(); x.restore(); };

/* ----- layar aplikasi seluler ----- */
G3.uiScreen = (A, W, H) => {
  const P = A.pal, c = G3.cv(W, H), x = c.getContext('2d'), s = W / 390, dk = LG.tone(P.p, -0.14), mut = '#6b7280', ink = '#15171c', tint = LG.mix(P.p, '#ffffff', 0.88), onP = LG.on(P.p, '#ffffff', '#101216');
  x.fillStyle = '#f3f4f7'; x.fillRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, W, 260 * s); g.addColorStop(0, P.p); g.addColorStop(1, dk); x.fillStyle = g; G3.rr(x, 0, -60 * s, W, 330 * s, 30 * s); x.fill();
  const mk = G3.artW(A.m, 360, onP === '#ffffff' ? 'light' : 'black'); x.globalAlpha = 0.12; x.drawImage(mk, W - 190 * s, -10 * s, 230 * s, 230 * s * mk.height / mk.width); x.globalAlpha = 1;
  G3.txtc(A, x, '9:41', 30 * s, 44 * s, 15 * s, onP, { bold: true });
  x.fillStyle = onP; for (let i = 0; i < 4; i++) x.fillRect(W - 88 * s + i * 5 * s, 38 * s - i * 2.2 * s, 3.2 * s, (4 + i * 2.2) * s); G3.rr(x, W - 52 * s, 31 * s, 24 * s, 12 * s, 3.5 * s); x.globalAlpha = 0.45; x.fill(); x.globalAlpha = 1; G3.rr(x, W - 50 * s, 33 * s, 17 * s, 8 * s, 2 * s); x.fill();
  x.fillStyle = '#000'; G3.rr(x, W / 2 - 54 * s, 12 * s, 108 * s, 32 * s, 16 * s); x.fill();
  G3.txtc(A, x, 'Selamat pagi,', 24 * s, 100 * s, 14 * s, onP, { alpha: 0.8 }); G3.txtc(A, x, 'Alya Pratama', 24 * s, 128 * s, 25 * s, onP, { head: true });
  x.fillStyle = 'rgba(255,255,255,0.22)'; x.beginPath(); x.arc(W - 50 * s, 112 * s, 22 * s, 0, 7); x.fill(); G3.txtc(A, x, 'AP', W - 50 * s, 118 * s, 15 * s, onP, { bold: true, align: 'center' });
  G3.shadowBox(x, 20 * s, 168 * s, W - 40 * s, 134 * s, 22 * s, '#fff', 26 * s, 8 * s);
  G3.txtc(A, x, 'Pengiriman hari ini', 40 * s, 204 * s, 13 * s, mut, {}); G3.txtc(A, x, '1.284', 40 * s, 256 * s, 44 * s, P.p, { head: true }); G3.txtc(A, x, '+12,4% dari kemarin', 40 * s, 284 * s, 12 * s, '#16a34a', { bold: true });
  const bars = [0.4, 0.62, 0.5, 0.78, 0.66, 0.92, 0.74]; bars.forEach((b, i) => { x.fillStyle = i === 5 ? P.p : LG.mix(P.p, '#ffffff', 0.7); G3.rr(x, W - 170 * s + i * 20 * s, 276 * s - b * 78 * s, 12 * s, b * 78 * s, 4 * s); x.fill(); });
  G3.txtc(A, x, 'Layanan', 24 * s, 346 * s, 18 * s, ink, { head: true }); G3.txtc(A, x, 'Lihat semua', W - 24 * s, 346 * s, 13 * s, P.p, { bold: true, align: 'right' });
  const items = [['box', 'Gudang', 'Kelola stok'], ['truck', 'Pengiriman', 'Atur armada'], ['pin', 'Lacak', 'Real-time'], ['chart', 'Laporan', 'Analitik']], cw = (W - 24 * s * 2 - 14 * s) / 2;
  items.forEach((it, i) => { const X = 24 * s + (i % 2) * (cw + 14 * s), Y = 368 * s + Math.floor(i / 2) * 118 * s; G3.shadowBox(x, X, Y, cw, 104 * s, 18 * s, '#fff', 18 * s, 5 * s, 0.1); x.fillStyle = tint; x.beginPath(); x.arc(X + 36 * s, Y + 36 * s, 21 * s, 0, 7); x.fill(); G3.glyph(x, it[0], X + 36 * s, Y + 36 * s, 24 * s, P.p); G3.txtc(A, x, it[1], X + 16 * s, Y + 82 * s, 15 * s, ink, { bold: true }); G3.txtc(A, x, it[2], X + 16 * s, Y + 98 * s, 11 * s, mut, {}); });
  G3.txtc(A, x, 'Aktivitas terbaru', 24 * s, 622 * s, 18 * s, ink, { head: true });
  [['Pesanan #8841 dikirim', 'Jakarta Selatan · 10 menit lalu', 'Dikirim'], ['Stok masuk 240 unit', 'Gudang Bekasi · 1 jam lalu', 'Selesai']].forEach((r, i) => { const Y = 642 * s + i * 76 * s; G3.shadowBox(x, 24 * s, Y, W - 48 * s, 64 * s, 16 * s, '#fff', 14 * s, 4 * s, 0.08); x.fillStyle = tint; G3.rr(x, 38 * s, Y + 14 * s, 36 * s, 36 * s, 11 * s); x.fill(); G3.glyph(x, i ? 'box' : 'truck', 56 * s, Y + 32 * s, 20 * s, P.p); G3.txtc(A, x, r[0], 88 * s, Y + 29 * s, 14 * s, ink, { bold: true }); G3.txtc(A, x, r[1], 88 * s, Y + 48 * s, 11 * s, mut, {}); x.fillStyle = tint; G3.rr(x, W - 100 * s, Y + 20 * s, 64 * s, 24 * s, 12 * s); x.fill(); G3.txtc(A, x, r[2], W - 68 * s, Y + 36 * s, 11 * s, P.p, { bold: true, align: 'center' }); });
  const tb = H - 86 * s; x.fillStyle = '#fff'; x.fillRect(0, tb, W, 86 * s); x.fillStyle = 'rgba(0,0,0,0.06)'; x.fillRect(0, tb, W, 1.5 * s);
  ['home', 'list', 'bell', 'user'].forEach((k, i) => { const cx = W / 8 + i * W / 4; G3.glyph(x, k, cx, tb + 28 * s, 24 * s, i === 0 ? P.p : '#9aa0aa'); G3.txtc(A, x, ['Beranda', 'Pesanan', 'Notifikasi', 'Akun'][i], cx, tb + 56 * s, 10.5 * s, i === 0 ? P.p : '#9aa0aa', { align: 'center', bold: i === 0 }); });
  x.fillStyle = '#0b0c0f'; G3.rr(x, W / 2 - 62 * s, H - 15 * s, 124 * s, 5 * s, 2.5 * s); x.fill();
  return c;
};

/* ----- ponsel ----- */
G3.phoneBuild = (T, A, o) => {
  const W = 7.15, H = 14.7, D = 0.78, R = 1.05, bv = 0.1, g = new T.Group(), fc = { natural: '#8f9094', black: '#25272b', white: '#d9d8d4' }[o.frame || 'natural'];
  const fm = new T.MeshPhysicalMaterial({ color: fc, metalness: 1, roughness: 0.3, envMapIntensity: 1.3 }), body = new T.ExtrudeGeometry(G3.rrShape(T, W - 2 * bv, H - 2 * bv, R - bv), { depth: D - 2 * bv, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelSegments: 4, curveSegments: 28 }); body.translate(0, 0, -(D - 2 * bv) / 2); g.add(new T.Mesh(body, fm));
  const btn = (x, y, h, z) => { const b = new T.Mesh(G3.rbox(T, 0.16, h, 0.34, 0.06, 2), fm); b.position.set(x, y, 0); g.add(b); };
  btn(W / 2 + 0.01, 2.2, 2.2); btn(-W / 2 - 0.01, 3.6, 0.9); btn(-W / 2 - 0.01, 2.3, 1.4); btn(-W / 2 - 0.01, 0.6, 1.4);
  if (o.screen) {
    const bz = new T.MeshPhysicalMaterial({ color: 0x050506, roughness: 0.1, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1 });
    const gl = G3.rrPlane(T, W - 0.18, H - 0.18, R - 0.09, null, bz, D / 2 + 0.002); g.add(gl);
    const sw = W - 0.46, sh = H - 0.46, sm = G3.emit(T, o.screen, o.gain || 1.35), tex = sm.map; const sc = G3.rrPlane(T, sw, sh, R - 0.23, tex, sm, D / 2 + 0.004); g.add(sc);
    const rf = G3.rrPlane(T, sw, sh, R - 0.23, null, G3.glassTop(T), D / 2 + 0.006); rf.renderOrder = 3; g.add(rf);
  } else {
    const bc = new T.Color(o.back || A.pal.p).lerp(new T.Color(0.5, 0.5, 0.5), 0.1), bk = G3.cv(1024, 2100), bx = bk.getContext('2d'); const gr = bx.createLinearGradient(0, 0, 1024, 2100); gr.addColorStop(0, '#' + bc.clone().lerp(new T.Color(1, 1, 1), 0.05).getHexString()); gr.addColorStop(1, '#' + bc.clone().lerp(new T.Color(0, 0, 0), 0.18).getHexString()); bx.fillStyle = gr; bx.fillRect(0, 0, 1024, 2100);
    const lv = LG.isDark(o.back || A.pal.p) ? 'light' : 'black', mk = G3.artW(A.m, 400, lv); bx.globalAlpha = 0.9; bx.drawImage(mk, 512 - 150, 1180 - 150 * mk.height / mk.width * 0.5, 300, 300 * mk.height / mk.width); bx.globalAlpha = 1;
    const bm = new T.MeshPhysicalMaterial({ map: G3.M.tex(T, bk), roughness: 0.32, metalness: 0, clearcoat: 0.22, clearcoatRoughness: 0.35, envMapIntensity: 0.4 }), bg = new T.ShapeGeometry(G3.rrShape(T, W - 0.18, H - 0.18, R - 0.09), 24); bg.rotateY(Math.PI); const bgm = new T.Mesh(bg, bm); const tex = bm.map; tex.repeat.set(1 / (W - 0.18), 1 / (H - 0.18)); tex.offset.set(0.5, 0.5); tex.wrapS = tex.wrapT = T.ClampToEdgeWrapping; bgm.position.z = -D / 2 - 0.002; g.add(bgm);
    const cg = new T.ExtrudeGeometry(G3.rrShape(T, 3.5, 3.6, 0.95), { depth: 0.12, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3, curveSegments: 20 }); cg.rotateY(Math.PI); const cm = new T.Mesh(cg, new T.MeshPhysicalMaterial({ color: new T.Color(bc).lerp(new T.Color(1, 1, 1), 0.08), roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.2 })); cm.position.set(1.55, H / 2 - 2.15, -D / 2 - 0.004); g.add(cm);
    const lens = (x, y) => { const z = -D / 2 - 0.2; const r1 = new T.Mesh(new T.CylinderGeometry(0.72, 0.72, 0.14, 40).rotateX(Math.PI / 2), new T.MeshPhysicalMaterial({ color: 0xb9bcc2, metalness: 1, roughness: 0.22, envMapIntensity: 1.4 })); r1.position.set(1.55 + x, H / 2 - 2.15 + y, z); g.add(r1); const r2 = new T.Mesh(new T.CylinderGeometry(0.52, 0.52, 0.16, 40).rotateX(Math.PI / 2), new T.MeshPhysicalMaterial({ color: 0x07080b, metalness: 0.2, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.8 })); r2.position.set(1.55 + x, H / 2 - 2.15 + y, z - 0.03); g.add(r2); const r3 = new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 0.18, 24).rotateX(Math.PI / 2), new T.MeshPhysicalMaterial({ color: 0x1f2a55, metalness: 0.5, roughness: 0.05, envMapIntensity: 2 })); r3.position.set(1.55 + x, H / 2 - 2.15 + y, z - 0.05); g.add(r3); };
    lens(0.8, 0.85); lens(0.8, -0.85); lens(-0.8, 0);
    const fl = new T.Mesh(new T.CircleGeometry(0.2, 24).rotateY(Math.PI), new T.MeshPhysicalMaterial({ color: 0xfff1c9, roughness: 0.3 })); fl.position.set(1.55 - 1.0, H / 2 - 2.15 + 1.25, -D / 2 - 0.11); g.add(fl);
  }
  return G3.shade(g);
};
G3.SCENES.push({
  id: 'phone', name: 'Smartphone', desc: 'Aplikasi di layar + bodi belakang berwarna brand',
  vars: [G3.VARS_BG, { k: 'frame', label: 'Rangka', opts: [['natural', 'Titanium'], ['black', 'Hitam'], ['white', 'Putih']] }],
  build(T, rig, A, v) {
    const lay = (ph, side) => { const l = new T.Group(); l.add(ph); l.rotation.x = side * Math.PI / 2; const sp = new T.Group(); sp.add(l); return sp; };
    const p1 = lay(G3.phoneBuild(T, A, { screen: G3.uiScreen(A, 1080, 2288), frame: v.frame }), -1); p1.position.set(-5.2, 0.4, 2.2); p1.rotation.y = 0.2; rig.add(p1);
    const p2 = lay(G3.phoneBuild(T, A, { frame: v.frame }), 1); p2.position.set(5.6, 0.4, -2.0); p2.rotation.y = Math.PI - 0.5; rig.add(p2);
    rig.target.set(0.2, 0.3, 0.2);
  },
  cam: { az: 0, el: 56, dist: 41 }, stage: { fov: 26, dof: 0.12, key: [-40, 52, 7, 1.2], sky: 1.0, shadowS: 24, exposure: 0.8 }
});

/* ----- laptop ----- */
G3.webScreen = (A, W, H) => {
  const P = A.pal, c = G3.cv(W, H), x = c.getContext('2d'), s = W / 1440, dk = LG.tone(P.p, -0.16), tint = LG.mix(P.p, '#ffffff', 0.9), ink = '#14171d', mut = '#5d6573', onP = LG.on(P.p, '#ffffff', '#101216');
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); const bg = x.createRadialGradient(W * 0.85, H * 0.2, 0, W * 0.85, H * 0.2, W * 0.7); bg.addColorStop(0, tint); bg.addColorStop(1, '#fff'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
  const lg = G3.artW(A.hn, 700, 'full'); const lh = 36 * s, lw = lh * lg.width / lg.height; x.drawImage(lg, 64 * s, 20 * s, lw, lh);
  ['Beranda', 'Layanan', 'Tarif', 'Tentang'].forEach((t, i) => G3.txtc(A, x, t, 700 * s + i * 112 * s, 46 * s, 16 * s, i === 0 ? P.p : mut, { bold: i === 0 }));
  x.fillStyle = P.p; G3.rr(x, W - 214 * s, 22 * s, 150 * s, 40 * s, 20 * s); x.fill(); G3.txtc(A, x, 'Hubungi kami', W - 139 * s, 48 * s, 15 * s, onP, { bold: true, align: 'center' });
  x.fillStyle = tint; G3.rr(x, 64 * s, 130 * s, 300 * s, 34 * s, 17 * s); x.fill(); x.fillStyle = P.p; x.beginPath(); x.arc(84 * s, 147 * s, 5 * s, 0, 7); x.fill(); G3.txtc(A, x, 'Solusi terintegrasi untuk bisnis Anda', 98 * s, 152 * s, 13.5 * s, P.p, { bold: true });
  const hy = G3.wrapTxt(A, x, A.br.tagline || A.br.name, 64 * s, 236 * s, 60 * s, ink, 640 * s, 68 * s, { head: true });
  G3.wrapTxt(A, x, 'Kelola, kemas, dan kirim lebih cepat dengan layanan yang andal, transparan, dan mudah dipantau dari satu tempat.', 64 * s, hy + 14 * s, 18 * s, mut, 560 * s, 28 * s, {});
  const by = hy + 118 * s; x.fillStyle = P.p; G3.rr(x, 64 * s, by, 190 * s, 54 * s, 27 * s); x.fill(); G3.txtc(A, x, 'Mulai sekarang', 159 * s, by + 33 * s, 16 * s, onP, { bold: true, align: 'center' }); x.strokeStyle = 'rgba(20,23,29,0.18)'; x.lineWidth = 2 * s; G3.rr(x, 272 * s, by, 220 * s, 54 * s, 27 * s); x.stroke(); G3.txtc(A, x, 'Pelajari lebih lanjut', 382 * s, by + 33 * s, 16 * s, ink, { bold: true, align: 'center' });
  [['99,8%', 'Akurasi pesanan'], ['24/7', 'Layanan pelanggan'], ['500+', 'Klien aktif']].forEach((t, i) => { G3.txtc(A, x, t[0], 64 * s + i * 190 * s, by + 120 * s, 30 * s, ink, { head: true }); G3.txtc(A, x, t[1], 64 * s + i * 190 * s, by + 144 * s, 13 * s, mut, {}); });
  const gx = x.createLinearGradient(760 * s, 120 * s, 1376 * s, 600 * s); gx.addColorStop(0, P.p); gx.addColorStop(1, dk); x.fillStyle = gx; G3.rr(x, 760 * s, 120 * s, 616 * s, 500 * s, 36 * s); x.fill();
  const mk = G3.artW(A.m, 600, onP === '#ffffff' ? 'light' : 'black'); x.globalAlpha = 0.22; x.drawImage(mk, 960 * s, 150 * s, 440 * s, 440 * s * mk.height / mk.width); x.globalAlpha = 1;
  G3.shadowBox(x, 800 * s, 190 * s, 300 * s, 170 * s, 22 * s, '#fff', 30 * s, 12 * s, 0.22); G3.txtc(A, x, 'Pesanan terkirim', 824 * s, 232 * s, 14 * s, mut, {}); G3.txtc(A, x, '1.284', 824 * s, 290 * s, 46 * s, P.p, { head: true }); [0.4, 0.6, 0.5, 0.8, 0.7, 0.95].forEach((b, i) => { x.fillStyle = i === 5 ? P.p : LG.mix(P.p, '#ffffff', 0.68); G3.rr(x, 824 * s + i * 44 * s, 342 * s - b * 28 * s, 28 * s, b * 28 * s, 6 * s); x.fill(); });
  G3.shadowBox(x, 1060 * s, 380 * s, 280 * s, 150 * s, 22 * s, '#fff', 30 * s, 12 * s, 0.22); x.fillStyle = tint; x.beginPath(); x.arc(1100 * s, 428 * s, 24 * s, 0, 7); x.fill(); G3.glyph(x, 'truck', 1100 * s, 428 * s, 28 * s, P.p); G3.txtc(A, x, 'Dalam perjalanan', 1138 * s, 424 * s, 15 * s, ink, { bold: true }); G3.txtc(A, x, 'Estimasi tiba 14:30', 1138 * s, 446 * s, 12.5 * s, mut, {}); x.fillStyle = '#e8eaf0'; G3.rr(x, 1084 * s, 486 * s, 232 * s, 10 * s, 5 * s); x.fill(); x.fillStyle = P.p; G3.rr(x, 1084 * s, 486 * s, 160 * s, 10 * s, 5 * s); x.fill();
  [['box', 'Pergudangan'], ['truck', 'Pengiriman'], ['pin', 'Pelacakan']].forEach((t, i) => { const X = 64 * s + i * 452 * s, Y = 690 * s; G3.shadowBox(x, X, Y, 424 * s, 170 * s, 22 * s, '#fff', 24 * s, 8 * s, 0.1); x.fillStyle = tint; G3.rr(x, X + 24 * s, Y + 24 * s, 52 * s, 52 * s, 16 * s); x.fill(); G3.glyph(x, t[0], X + 50 * s, Y + 50 * s, 28 * s, P.p); G3.txtc(A, x, t[1], X + 24 * s, Y + 110 * s, 20 * s, ink, { head: true }); x.fillStyle = '#e6e8ee'; G3.rr(x, X + 24 * s, Y + 126 * s, 340 * s, 8 * s, 4 * s); x.fill(); G3.rr(x, X + 24 * s, Y + 144 * s, 250 * s, 8 * s, 4 * s); x.fill(); });
  return c;
};
G3.keyboardTex = (T, body, o) => G3.cache('kb' + body + o, () => {
  const W = 2048, H = 1400, c = G3.cv(W, H), x = c.getContext('2d'), b = G3.cv(W, H), y = b.getContext('2d'); x.fillStyle = body; x.fillRect(0, 0, W, H); y.fillStyle = '#6c6c6c'; y.fillRect(0, 0, W, H);
  const kx = 90, ky = 130, kw = W - 180, kh = 760; x.fillStyle = '#17181b'; G3.rr(x, kx - 14, ky - 14, kw + 28, kh + 28, 22); x.fill(); y.fillStyle = '#202020'; G3.rr(y, kx - 14, ky - 14, kw + 28, kh + 28, 22); y.fill();
  const rows = [14, 14, 14, 13, 12, 9], r = LG.rng(5), L = 'QWERTYUIOP'; let yy = ky + 8; const rh = (kh - 16) / 6;
  rows.forEach((n, ri) => { const gap = 9, kw2 = (kw - 16 - gap * (n - 1)) / n; for (let i = 0; i < n; i++) { const X = kx + 8 + i * (kw2 + gap), Hh = ri === 0 ? rh * 0.72 : rh - gap; x.fillStyle = '#25272c'; G3.rr(x, X, yy, kw2, Hh, 10); x.fill(); y.fillStyle = '#d0d0d0'; G3.rr(y, X, yy, kw2, Hh, 10); y.fill(); x.fillStyle = 'rgba(255,255,255,0.05)'; G3.rr(x, X + 2, yy + 2, kw2 - 4, Hh * 0.5, 8); x.fill(); if (ri === 2 && i > 0 && i < 11) { x.fillStyle = 'rgba(235,238,245,0.7)'; x.font = '600 34px system-ui,Arial,sans-serif'; x.textAlign = 'center'; x.fillText(L[i - 1] || '', X + kw2 / 2, yy + Hh * 0.62); } } yy += ri === 0 ? rh * 0.72 + gap : rh; });
  const tw = 760, th = 440, tx = (W - tw) / 2, ty = ky + kh + 70; x.strokeStyle = 'rgba(0,0,0,0.28)'; x.lineWidth = 3; G3.rr(x, tx, ty, tw, th, 22); x.stroke(); y.strokeStyle = '#303030'; y.lineWidth = 5; G3.rr(y, tx, ty, tw, th, 22); y.stroke();
  return [c, b];
});
G3.laptopBuild = (T, A, o) => {
  const w = 31.2, d = 21.8, th = 1.15, lt = 0.55, g = new T.Group(), col = o.color === 'gray' ? '#5a5d63' : '#c9ccd2';
  const am = new T.MeshPhysicalMaterial({ color: col, metalness: 1, roughness: 0.34, envMapIntensity: 1.25 }), kb = G3.keyboardTex(T, col, o.color || 'silver');
  const base = new T.Mesh(G3.rbox(T, w, th, d, 0.42, 4), am); base.position.y = th / 2; g.add(base);
  const deck = new T.Mesh(new T.PlaneGeometry(w - 0.5, d - 0.5), new T.MeshPhysicalMaterial({ map: G3.M.tex(T, kb[0]), bumpMap: G3.lin(T, kb[1]), bumpScale: 0.06, metalness: 0.6, roughness: 0.42, envMapIntensity: 1 })); deck.rotation.x = -Math.PI / 2; deck.position.set(0, th + 0.004, 0); g.add(deck);
  const hinge = new T.Group(); hinge.position.set(0, th + 0.1, -d / 2 + 0.55); g.add(hinge); const lid = new T.Mesh(G3.rbox(T, w, lt, d - 0.7, 0.28, 3), am); lid.position.set(0, lt / 2, (d - 0.7) / 2); hinge.add(lid);
  const sw = 29.0, sh = sw / 1.6, bz = new T.Mesh(new T.ShapeGeometry(G3.rrShape(T, w - 1.0, d - 1.5, 0.45), 16), new T.MeshPhysicalMaterial({ color: 0x050506, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1 })); bz.rotation.x = Math.PI / 2; bz.position.set(0, -0.004, (d - 0.7) / 2 - 0.05); hinge.add(bz);
  const sm = G3.emit(T, o.screen, 1.3), scr = new T.Mesh(new T.PlaneGeometry(sw, sh), sm); scr.rotation.x = Math.PI / 2; scr.position.set(0, -0.008, (d - 0.7) - 0.95 - sh / 2); hinge.add(scr);
  const gl = new T.Mesh(new T.PlaneGeometry(sw, sh), G3.glassTop(T)); gl.rotation.x = Math.PI / 2; gl.position.copy(scr.position); gl.position.y -= 0.004; gl.renderOrder = 3; hinge.add(gl);
  const cam = new T.Mesh(new T.CircleGeometry(0.16, 16), new T.MeshBasicMaterial({ color: 0x15171c })); cam.rotation.x = Math.PI / 2; cam.position.set(0, -0.01, (d - 0.7) - 0.5); hinge.add(cam);
  hinge.rotation.x = -(o.open || 106) * Math.PI / 180; return G3.shade(g);
};
G3.SCENES.push({
  id: 'laptop', name: 'Laptop & Website', desc: 'Situs web brand di layar laptop',
  vars: [G3.VARS_BG, { k: 'color', label: 'Bodi', opts: [['silver', 'Perak'], ['gray', 'Abu gelap']] }],
  build(T, rig, A, v) { const lp = G3.laptopBuild(T, A, { screen: G3.webScreen(A, 1920, 1200), color: v.color }); lp.rotation.y = -0.2; rig.add(lp); rig.target.set(0, 9.5, -1); },
  cam: { az: 6, el: 20, dist: 82 }, stage: { fov: 24, dof: 0.12, key: [-40, 48, 7, 1.2], sky: 1.0, shadowS: 40, exposure: 0.8 }
});

/* ----- kontur dari topeng piksel (marching squares) -> bentuk 3D ----- */
G3.march = (a, w, h, thr) => {
  const E = new Map(), pt = new Map(), val = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : a[y * w + x], key = (t, x, y) => (y * (w + 2) + x) * 2 + t;
  const cr = (t, x, y) => { const k = key(t, x, y); if (!pt.has(k)) { const v0 = val(x, y), v1 = t === 0 ? val(x + 1, y) : val(x, y + 1), f = (thr - v0) / (v1 - v0 || 1e-9); pt.set(k, t === 0 ? [x + f, y] : [x, y + f]); } return k; };
  const lk = (p, q) => { (E.get(p) || E.set(p, []).get(p)).push(q); (E.get(q) || E.set(q, []).get(q)).push(p); };
  for (let y = -1; y < h; y++) for (let x = -1; x < w; x++) {
    const c = (val(x, y) > thr ? 1 : 0) | (val(x + 1, y) > thr ? 2 : 0) | (val(x + 1, y + 1) > thr ? 4 : 0) | (val(x, y + 1) > thr ? 8 : 0); if (c === 0 || c === 15) continue;
    const T = () => cr(0, x, y), B = () => cr(0, x, y + 1), L = () => cr(1, x, y), R = () => cr(1, x + 1, y);
    switch (c) { case 1: case 14: lk(L(), T()); break; case 2: case 13: lk(T(), R()); break; case 3: case 12: lk(L(), R()); break; case 4: case 11: lk(R(), B()); break; case 6: case 9: lk(T(), B()); break; case 7: case 8: lk(L(), B()); break;
      case 5: { const m = (val(x, y) + val(x + 1, y) + val(x + 1, y + 1) + val(x, y + 1)) / 4 > thr; if (m) { lk(L(), B()); lk(T(), R()); } else { lk(L(), T()); lk(R(), B()); } break; }
      case 10: { const m = (val(x, y) + val(x + 1, y) + val(x + 1, y + 1) + val(x, y + 1)) / 4 > thr; if (m) { lk(L(), T()); lk(R(), B()); } else { lk(T(), R()); lk(L(), B()); } break; } }
  }
  const seen = new Set(), loops = [];
  for (const k0 of E.keys()) { if (seen.has(k0)) continue; const lp = []; let prev = -1, cur = k0; for (let g = 0; g < 4e6; g++) { seen.add(cur); lp.push(pt.get(cur)); const ns = E.get(cur); if (!ns) break; const nx = ns[0] === prev ? ns[1] : ns[0]; if (nx === undefined || nx === k0) break; prev = cur; cur = nx; } if (lp.length > 3) loops.push(lp); }
  return loops;
};
G3.dp = (p, eps) => { // Douglas-Peucker pada loop tertutup
  const n = p.length; if (n < 8) return p; let far = 0, fd = 0; for (let i = 1; i < n; i++) { const d = Math.hypot(p[i][0] - p[0][0], p[i][1] - p[0][1]); if (d > fd) { fd = d; far = i; } }
  const seg = (a, b) => { const out = [], st = [[a, b]], keep = new Uint8Array(n); keep[a] = 1; keep[b % n] = 1; while (st.length) { const [s, e] = st.pop(); const A = p[s % n], B = p[e % n], dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1e-9; let md = 0, mi = -1; for (let i = s + 1; i < e; i++) { const q = p[i % n], d = Math.abs((q[0] - A[0]) * dy - (q[1] - A[1]) * dx) / L; if (d > md) { md = d; mi = i; } } if (md > eps && mi >= 0) { keep[mi % n] = 1; st.push([s, mi], [mi, e]); } } return keep; };
  const k1 = seg(0, far), k2 = seg(far, n), res = []; for (let i = 0; i < n; i++) if (k1[i] || k2[i]) res.push(p[i]); return res.length >= 3 ? res : p;
};
G3.loopsShapes = (T, loops, kx, ky, cx, cy) => {
  const polys = loops.map(l => l.map(q => [(q[0] - cx) * kx, -(q[1] - cy) * ky])), area = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
  const inside = (q, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > q[1]) !== (b[1] > q[1]) && q[0] < (b[0] - a[0]) * (q[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const info = polys.map(p => ({ p, a: Math.abs(area(p)), d: 0, par: -1 })); info.forEach((a, i) => info.forEach((b, j) => { if (i !== j && b.a > a.a && inside(a.p[0], b.p)) { a.d++; if (a.par < 0 || b.a < info[a.par].a) a.par = j; } }));
  const out = []; info.forEach((o, i) => { if (o.d % 2) return; const s = new T.Shape(o.p.map(q => new T.Vector2(q[0], q[1]))); info.forEach(h => { if (h.d % 2 && h.par === i) s.holes.push(new T.Path(h.p.map(q => new T.Vector2(q[0], q[1])))); }); out.push(s); }); return out;
};
G3.signBuild = (T, sc, o) => {
  const map = LG.vmap(sc.col, 'full'), bb = LG.sceneBounds(sc), bw = bb[2] - bb[0], bh = bb[3] - bb[1], RES = o.res || 2000, k = RES / Math.max(bw, bh), w = Math.ceil(bw * k) + 6, h = Math.ceil(bh * k) + 6, cmpx = o.width / (bw * k), mt = [k, 0, 0, k, -bb[0] * k + 3, -bb[1] * k + 3];
  const mask = items => { const c = G3.cv(w, h), x = c.getContext('2d'); LG.draw(x, { parts: items, col: sc.col }, { v: 'light', alpha: 1 }, mt); const d = x.getImageData(0, 0, w, h).data, a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] / 255; return a; };
  const groups = new Map(); sc.parts.forEach(p => { p.items.forEach(L => { const c = L.c && L.c[0] === '#' ? L.c : map(L.c), L2 = Object.assign({}, L, { op: 1 }); if (!groups.has(c)) groups.set(c, []); groups.get(c).push({ m: p.m, items: [L2] }); }); });
  let regs = []; if (o.mono) { const all = []; groups.forEach(v => v.forEach(q => all.push(q))); regs = [{ col: o.mono, a: mask(all) }]; } else { const arr = Array.from(groups.entries()).map(e => ({ col: e[0], a: mask(e[1]) })); let cov = new Float32Array(w * h); for (let i = arr.length - 1; i >= 0; i--) { const a = arr[i].a, v = new Float32Array(w * h); for (let j = 0; j < v.length; j++) { v[j] = a[j] * (1 - cov[j]); if (a[j] > cov[j]) cov[j] = a[j]; } regs.push({ col: arr[i].col, a: v }); } regs.reverse(); }
  const g = new T.Group(), dep = o.depth || 2.2, bv = Math.min(0.14, dep * 0.08);
  regs.forEach(r => { const loops = G3.march(r.a, w, h, 0.5).map(l => G3.dp(l, 0.5)).filter(l => l.length >= 3); if (!loops.length) return; const shapes = G3.loopsShapes(T, loops, cmpx, cmpx, w / 2, h / 2); if (!shapes.length) return; const geo = new T.ExtrudeGeometry(shapes, { depth: dep - 2 * bv, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelOffset: -bv, bevelSegments: 2, curveSegments: 1 }); const fm = o.faceMat(r.col), sm = o.sideMat ? o.sideMat(r.col) : fm; g.add(new T.Mesh(geo, [fm, sm])); });
  g.userData.size = [bw * k * cmpx, bh * k * cmpx]; return G3.shade(g);
};
G3.SCENES.push({
  id: 'sign', name: 'Signage 3D', desc: 'Logo timbul (extruded) di dinding',
  vars: [G3.VARS_BG, { k: 'finish', label: 'Material', opts: [['color', 'Akrilik warna'], ['gold', 'Emas'], ['chrome', 'Krom'], ['white', 'Putih']] }],
  build(T, rig, A, v) {
    rig.backMat.bumpMap = G3.M.tex(T, G3.plaster(), { lin: 1 }); rig.backMat.bumpScale = 0.03; rig.backMat.needsUpdate = true;
    const f = v.finish, P = A.pal, sc = A.hn, face = c => new T.MeshPhysicalMaterial({ color: c, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.12, envMapIntensity: 1 }), white = new T.MeshPhysicalMaterial({ color: '#f1f0ec', roughness: 0.5, clearcoat: 0.2, envMapIntensity: 0.8 });
    const gold = new T.MeshPhysicalMaterial({ color: '#d8a64a', metalness: 1, roughness: 0.24, envMapIntensity: 1.6 }), chrome = new T.MeshPhysicalMaterial({ color: '#dfe3ea', metalness: 1, roughness: 0.14, envMapIntensity: 1.7 }), wh = new T.MeshPhysicalMaterial({ color: '#f4f3ef', roughness: 0.62, envMapIntensity: 0.7 });
    const o = f === 'color' ? { faceMat: face, sideMat: () => white } : { mono: '#fff', faceMat: () => ({ gold, chrome, white: wh }[f]) };
    const W0 = 78, sg = G3.signBuild(T, sc, Object.assign({ width: W0, depth: 3.0 }, o)), sz = sg.userData.size, zw = -(rig.o.zb + rig.o.R);
    const pv = new T.Group(); pv.add(sg); pv.position.set(0, 82, zw + 2.4); rig.add(pv);
    for (const dx of [-0.42, -0.14, 0.14, 0.42]) { const st = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 2.8, 16).rotateX(Math.PI / 2), new T.MeshPhysicalMaterial({ color: '#c8ccd2', metalness: 1, roughness: 0.3 })); st.position.set(dx * sz[0], dx > 0 ? -sz[1] * 0.35 : sz[1] * 0.35, -1.0); G3.shade(st); pv.add(st); }
    rig.target.set(0, 82, zw);
  },
  cam: { az: -26, el: 5, dist: 150 }, stage: { fov: 26, dof: 0.12, key: [-30, 50, 16, 1.0], sky: 1.0, skyMin: 0.55, shadowS: 70, exposure: 0.85, zb: 60, R: 40 }
});

/* ----- cup kertas ----- */
G3.cupBuild = (T, A, o) => {
  const H = 11.2, Rt = 3.95, Rb = 2.75, g = new T.Group(), ro = y => Rb + (Rt - Rb) * y / H, P = [], arc = (cx, cy, r, a0, a1, n) => { for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; P.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
  P.push([0, 0.5], [Rb - 0.6, 0.5], [Rb - 0.45, 0.12], [Rb - 0.28, 0.0], [Rb - 0.05, 0.03], [ro(0.4), 0.4]); P.push([Rt - 0.02, H - 0.4]); arc(Rt - 0.04, H - 0.2, 0.22, 0, 180, 10); P.push([Rt - 0.5, H - 0.25]); P.push([Rb - 0.3, 0.85]); P.push([0, 0.85]);
  const col = new T.Color(o.col), pm = new T.MeshPhysicalMaterial({ color: col, roughness: 0.5, clearcoat: 0.28, clearcoatRoughness: 0.35, bumpMap: G3.M.tex(T, G3.paperBump(), { lin: 1, rep: [5, 5] }), bumpScale: 0.004, envMapIntensity: 0.9, side: T.DoubleSide });
  g.add(new T.Mesh(G3.lathe(T, P, 120), pm));
  if (o.coffee) { const y = H - 1.7, cf = new T.Mesh(new T.CircleGeometry(ro(y) - 0.45, 64), new T.MeshPhysicalMaterial({ color: '#2a170d', roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1 })); cf.rotation.x = -Math.PI / 2; cf.position.y = y; g.add(cf); }
  const sc = o.deco || A.vn, ar = sc.W / sc.H, hd = Math.min(5.2, 5.4 / ar), wd = hd * ar, yc = 6.2, Rm = ro(yc), arcDeg = Math.min(150, wd / Rm * 180 / Math.PI);
  const dm = new T.MeshPhysicalMaterial({ map: G3.M.tex(T, G3.artW(sc, 900, o.ink || G3.inkOn(o.col, A))), transparent: true, roughness: 0.4, clearcoat: 0.3, envMapIntensity: 0.9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  const dg = new T.CylinderGeometry(ro(yc + hd / 2) + 0.012, ro(yc - hd / 2) + 0.012, hd, 64, 1, true, (-arcDeg / 2 - (o.ry || 0) * 180 / Math.PI) * Math.PI / 180, arcDeg * Math.PI / 180), dc = new T.Mesh(dg, dm); dc.position.y = yc; dc.renderOrder = 2; g.add(dc);
  if (o.sleeve) { const sy0 = 3.2, sy1 = 7.9, sh = sy1 - sy0, kc = G3.cache('slv', () => G3.kraft()), sm = new T.MeshPhysicalMaterial({ map: G3.M.tex(T, kc, { rep: [2, 1] }), roughness: 0.82, bumpMap: G3.M.tex(T, G3.kraftBump(), { lin: 1, rep: [2, 1] }), bumpScale: 0.01, side: T.DoubleSide, envMapIntensity: 0.5 }); const sl = new T.Mesh(new T.CylinderGeometry(ro(sy1) + 0.1, ro(sy0) + 0.1, sh, 96, 1, true), sm); sl.position.y = (sy0 + sy1) / 2; g.add(sl); dc.visible = false;
    const lg = G3.artW(A.hn, 900, 'black'), lw = Math.min(4.6, 2.6 * lg.width / lg.height), lh = lw * lg.height / lg.width, Rm2 = ro(5.55) + 0.115, ad = lw / Rm2 * 180 / Math.PI, lm = new T.MeshPhysicalMaterial({ map: G3.M.tex(T, lg), transparent: true, roughness: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); const ld = new T.Mesh(new T.CylinderGeometry(ro(5.55 + lh / 2) + 0.11, ro(5.55 - lh / 2) + 0.11, lh, 48, 1, true, (-ad / 2 - (o.ry || 0) * 180 / Math.PI) * Math.PI / 180, ad * Math.PI / 180), lm); ld.position.y = 5.55; ld.renderOrder = 2; g.add(ld); }
  if (o.lid) {
    const lp = [[4.22, H - 1.0], [4.28, H - 0.55], [4.26, H + 0.2], [4.14, H + 0.43], [3.85, H + 0.5], [3.55, H + 0.45], [3.3, H + 0.36], [3.05, H + 0.46], [2.7, H + 0.62], [2.0, H + 0.78], [1.0, H + 0.86], [0, H + 0.88]], pts = G3.curve2(T, lp, 60);
    const lm = new T.MeshPhysicalMaterial({ color: o.lid, roughness: 0.46, clearcoat: 0.15, clearcoatRoughness: 0.5, envMapIntensity: 0.9, side: T.DoubleSide }); const ls = new T.Mesh(G3.lathe(T, pts, 120), lm); g.add(ls);
    const sip = new T.Mesh(new T.CircleGeometry(0.5, 24), new T.MeshPhysicalMaterial({ color: 0x050505, roughness: 0.35 })); sip.scale.set(1, 0.42, 1); sip.rotation.x = -Math.PI / 2 + 0.12; const sa = -(o.ry || 0) - 0.5; sip.position.set(2.75 * Math.sin(sa), H + 0.7, 2.75 * Math.cos(sa)); sip.rotation.order = 'YXZ'; sip.rotation.y = sa; g.add(sip);
  }
  G3.shade(g); dc.castShadow = false; g.rotation.y = o.ry || 0; return g;
};
G3.SCENES.push({
  id: 'cup', name: 'Cup Kopi', desc: 'Cup kertas dengan lid & sleeve',
  vars: [G3.VARS_BG, { k: 'color', label: 'Warna cup', opts: [['white', 'Putih'], ['brand', 'Warna brand'], ['black', 'Hitam']] }],
  build(T, rig, A, v) {
    const col = { white: '#f6f4f0', brand: A.pal.p, black: '#1d1f23' }[v.color] || '#f6f4f0', alt = v.color === 'brand' ? '#f6f4f0' : A.pal.p;
    const c1 = G3.cupBuild(T, A, { col, lid: v.color === 'black' ? '#2a2c30' : '#1f2125', sleeve: v.color !== 'brand', ry: 0.1 }); c1.position.set(-4.3, 0, 1.2); rig.add(c1);
    const c2 = G3.cupBuild(T, A, { col: alt, coffee: true, ry: -0.2 }); c2.position.set(4.6, 0, -2.0); rig.add(c2);
    rig.target.set(0.2, 6.2, 0);
  },
  cam: { az: 6, el: 22, dist: 52 }, stage: { fov: 24, dof: 0.1, key: [-42, 46, 7, 1.2], sky: 1.0, shadowS: 22, exposure: 0.8 }
});
