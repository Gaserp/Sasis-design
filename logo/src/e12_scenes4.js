/* ================= Adegan 3D: tote bag, notebook & pen, alat tulis ================= */
/* ---------- TOTE BAG (flat-lay) ---------- */
G3.toteBuild = (T, A, o) => {
  const w = 36, h = 40, g = new T.Group(), S = 1400, SH = Math.round(S * h / w), P = A.pal, base = o.col, dark = LG.isDark(base);
  const c = G3.cv(S, SH), x = c.getContext('2d'), nz = G3.noise(256, 256, 5, 3, 41), cl = G3.cloth(base); x.drawImage(cl, 0, 0, S, SH);
  const sc = A.v, lw = 720, lg = G3.artW(sc, lw, dark ? 'light' : (o.ink === 'brand' ? 'full' : 'black')); x.save(); x.globalAlpha = 0.94; x.drawImage(lg, (S - lw) / 2, SH * 0.36, lw, lw * lg.height / lg.width); x.restore();
  const tx = G3.M.tex(T, c), wv = G3.lin(T, G3.tiled(G3.weave(6), S, SH, 15, 17));
  const mat = new T.MeshPhysicalMaterial({ map: tx, roughness: 0.95, metalness: 0, bumpMap: wv, bumpScale: 0.05, sheen: 1, sheenRoughness: 0.5, sheenColor: new T.Color(base).lerp(new T.Color(1, 1, 1), 0.5), envMapIntensity: 0.7 });
  const gw = 110, gh = 124, geo = new T.PlaneGeometry(w, h, gw, gh), pos = geo.attributes.position, th = 2.3;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) / w + 0.5, v = pos.getY(i) / h + 0.5, e = Math.pow(4 * u * (1 - u), 0.32) * Math.pow(4 * v * (1 - v), 0.3), fold = (Math.sin(u * 6.5 + 1.1 + 0.9 * Math.sin(v * 3.6)) * 0.5 + Math.sin(v * 8.5 + u * 2.7 + 0.4) * 0.4 + Math.sin(u * 15 - v * 11 + 2.0) * 0.14 + Math.sin(u * 31 + v * 7) * 0.04) * 1.7 + Math.exp(-Math.pow((v - 0.95) / 0.07, 2)) * Math.sin(u * 40) * 0.12;
    pos.setZ(i, th * e + fold * Math.pow(e, 1.4) + 0.02);
  }
  geo.computeVertexNormals(); const fr = new T.Mesh(geo, mat), bk = new T.Mesh(geo, new T.MeshPhysicalMaterial({ color: new T.Color(base).multiplyScalar(0.92), roughness: 0.95, bumpMap: wv, bumpScale: 0.05, sheen: 1, sheenRoughness: 0.5, sheenColor: new T.Color(base).lerp(new T.Color(1, 1, 1), 0.5) })); bk.scale.z = -1; g.add(fr); g.add(bk);
  // hem atas
  const hem = new T.Mesh(new T.PlaneGeometry(w, 0.5), new T.MeshBasicMaterial({ color: new T.Color(base).multiplyScalar(0.6), transparent: true, opacity: 0.35 })); hem.position.set(0, h / 2 - 3.2, th * 0.16 + 0.04); hem.visible = false; g.add(hem);
  // tali
  const sm = new T.MeshPhysicalMaterial({ map: G3.M.tex(T, G3.cloth(o.strap || base)), roughness: 0.92, bumpMap: G3.lin(T, G3.weave(6)), bumpScale: 0.04, sheen: 1, sheenRoughness: 0.5, sheenColor: new T.Color(o.strap || base).lerp(new T.Color(1, 1, 1), 0.5), envMapIntensity: 0.7 });
  const strap = (sx) => { const pts = [[sx * 9.5, h / 2 - 4, 0.3], [sx * 9.2, h / 2 + 5, 0.6], [sx * 6.4, h / 2 + 15.5, 0.55], [0, h / 2 + 22, 0.5], [-sx * 6.4, h / 2 + 15.5, 0.55], [-sx * 9.2, h / 2 + 5, 0.6], [-sx * 9.5, h / 2 - 4, 0.3]].map(p => new T.Vector3(p[0], p[1], p[2])); const cv = new T.CatmullRomCurve3(pts, false, 'centripetal'), tg = new T.TubeGeometry(cv, 90, 1.35, 12, false); tg.scale(1, 1, 0.16); const m = new T.Mesh(tg, sm); return m; };
  const s1 = strap(1); g.add(s1); for (const sx of [-9.5, 9.5]) { const st = new T.Mesh(new T.BoxGeometry(2.9, 7.5, 0.14), sm); st.position.set(sx, h / 2 - 2.3, 0.42); g.add(st); const xs = new T.Mesh(new T.PlaneGeometry(2.7, 0.08), new T.MeshBasicMaterial({ color: new T.Color(base).multiplyScalar(0.5) })); void xs; }
  G3.shade(g); return g;
};
G3.SCENES.push({
  id: 'tote', name: 'Tote Bag', desc: 'Tas kain sablon (flat-lay)',
  vars: [G3.bgVar('stone'), { k: 'color', label: 'Warna kain', opts: [['natural', 'Natural'], ['brand', 'Warna brand'], ['black', 'Hitam'], ['sand', 'Pasir']] }, { k: 'ink', label: 'Tinta', opts: [['black', 'Hitam'], ['brand', 'Warna brand']] }],
  build(T, rig, A, v) {
    const col = { natural: '#cfc1a3', brand: A.pal.p, black: '#1f2125', sand: '#cdbd9f' }[v.color] || '#cfc1a3', tote = G3.toteBuild(T, A, { col, ink: v.ink, strap: col }); tote.rotation.x = -Math.PI / 2; tote.rotation.z = 0.11; const sp = new T.Group(); sp.add(tote); sp.rotation.y = 0; sp.position.set(0, 0.04, 8); rig.add(sp);
    rig.target.set(0, 0, -4);
  },
  cam: { az: 0, el: 54, dist: 140 }, stage: { fov: 26, dof: 0.2, key: [-52, 34, 8, 1.35], sky: 1.0, shadowS: 56, exposure: 0.8 }
});

/* ---------- NOTEBOOK & PEN ---------- */
G3.notebookBuild = (T, A, o) => {
  const w = 14.8, d = 21, th = 1.9, ct = 0.32, g = new T.Group(), P = A.pal, base = o.col, dark = LG.isDark(base), S = 1200, SH = Math.round(S * d / w);
  const c = G3.cv(S, SH), x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, S, SH); const nz = G3.noise(256, 256, 3, 2, 17); const im = x.getImageData(0, 0, S, SH);
  for (let i = 0; i < S * SH; i++) { const px = i % S, py = (i / S) | 0, v = (nz[((py % 256) * 256) + (px % 256)] - 0.5) * 22; im.data[i * 4] += v; im.data[i * 4 + 1] += v; im.data[i * 4 + 2] += v; } x.putImageData(im, 0, 0);
  const mkw = 380, mark = G3.artW(A.m, mkw, dark ? 'light' : 'black');
  const mask = G3.cv(S, SH), mx = mask.getContext('2d'); mx.fillStyle = '#000'; mx.fillRect(0, 0, S, SH); const ml = G3.artW(A.m, mkw, 'light'); mx.drawImage(ml, (S - mkw) / 2, SH * 0.38, mkw, mkw * ml.height / ml.width);
  const fin = o.finish; if (fin === 'print') x.drawImage(mark, (S - mkw) / 2, SH * 0.38, mkw, mkw * mark.height / mark.width);
  const nm = G3.txtc(A, x, String(A.br.name).toUpperCase(), S / 2, SH * 0.38 + mkw * 0.95, 34, fin === 'print' ? (dark ? '#ffffffcc' : '#101216cc') : (dark ? '#ffffff55' : '#00000044'), { align: 'center', track: 0.28 }); void nm;
  const cover = new T.MeshPhysicalMaterial({ map: G3.M.tex(T, c), roughness: 0.72, metalness: 0, bumpMap: G3.lin(T, G3.tiled(G3.leather(), S, SH, 8, 11)), bumpScale: 0.012, clearcoat: 0.15, clearcoatRoughness: 0.6, envMapIntensity: 0.7 }), edge = new T.MeshPhysicalMaterial({ color: new T.Color(base).multiplyScalar(0.9), roughness: 0.75, bumpMap: G3.M.tex(T, G3.leather(), { lin: 1, rep: [9, 12] }), bumpScale: 0.01 });
  const topM = [edge, edge, cover, edge, edge, edge], plain = new T.MeshPhysicalMaterial({ color: new T.Color(base), roughness: 0.78, bumpMap: G3.M.tex(T, G3.leather(), { lin: 1, rep: [9, 12] }), bumpScale: 0.01 });
  const front = new T.Mesh(G3.rbox(T, w, ct, d, 0.14, 3), topM); front.position.set(0, th - ct / 2, 0); g.add(front);
  const back = new T.Mesh(G3.rbox(T, w, ct, d, 0.14, 3), plain); back.position.set(0, ct / 2, 0); g.add(back);
  const spine = new T.Mesh(G3.rbox(T, 0.55, th, d, 0.2, 3), plain); spine.position.set(-w / 2 + 0.27, th / 2, 0); g.add(spine);
  const pc = G3.cv(256, 512), px = pc.getContext('2d'); px.fillStyle = '#f4efe2'; px.fillRect(0, 0, 256, 512); for (let i = 0; i < 512; i += 4) { px.fillStyle = 'rgba(120,105,80,' + (0.18 + ((i * 13) % 7) * 0.03) + ')'; px.fillRect(0, i, 256, 1.4); }
  const pg = G3.M.tex(T, pc), pm = new T.MeshPhysicalMaterial({ map: pg, roughness: 0.9, bumpMap: G3.lin(T, pc), bumpScale: 0.01 }), pt = new T.MeshPhysicalMaterial({ color: '#f6f2e8', roughness: 0.92 });
  const pages = new T.Mesh(G3.rbox(T, w - 0.7, th - 2 * ct + 0.02, d - 0.5, 0.03, 1), [pm, pm, pt, pt, pm, pm]); pages.position.set(0.1, th / 2, 0); g.add(pages);
  // karet pengikat
  const em = new T.MeshPhysicalMaterial({ color: dark ? '#0d0e10' : '#1c1d20', roughness: 0.6, envMapIntensity: 0.6 }), ex = w / 2 - 3.2; const band = new T.Mesh(new T.BoxGeometry(0.85, 0.07, d + 0.1), em); band.position.set(ex, th + 0.03, 0); g.add(band); for (const sz of [-1, 1]) { const sd = new T.Mesh(new T.BoxGeometry(0.85, th + 0.06, 0.07), em); sd.position.set(ex, th / 2, sz * (d / 2 + 0.05)); g.add(sd); }
  const rb = new T.Mesh(new T.PlaneGeometry(0.7, 5), new T.MeshPhysicalMaterial({ color: o.ribbon || P.a, roughness: 0.4, side: T.DoubleSide, sheen: 1, sheenColor: new T.Color(1, 1, 1) })); rb.rotation.x = -Math.PI / 2; rb.position.set(1.8, 0.04, d / 2 + 1.9); rb.rotation.z = 0.12; g.add(rb);
  if (fin === 'foil' || fin === 'silver') { const fm = new T.MeshPhysicalMaterial({ color: fin === 'silver' ? 0xdfe4ea : 0xd9a63f, metalness: 1, roughness: 0.3, envMapIntensity: 1.35, bumpMap: G3.lin(T, G3.tiled(G3.paperBump(), S, SH, 4, 6)), bumpScale: 0.03, alphaMap: G3.M.tex(T, mask, { lin: 1 }), alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); const fp = new T.Mesh(new T.PlaneGeometry(w, d), fm); fp.rotation.x = -Math.PI / 2; fp.position.set(0, th + 0.004, 0); g.add(fp); }
  if (fin === 'emboss') { cover.bumpMap = G3.M.tex(T, (() => { const b = G3.cv(S / 2, SH / 2), q = b.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, S / 2, SH / 2); q.filter = 'blur(2px)'; q.drawImage(mask, 0, 0, S / 2, SH / 2); return b; })(), { lin: 1 }); cover.bumpScale = -0.09; cover.needsUpdate = true; }
  return G3.shade(g);
};
G3.penBuild = (T, A, o) => {
  const g = new T.Group(), L = 14, R = 0.52, col = o.col, P = [[0, 0], [0.12, 0.02], [0.28, 0.1], [0.42, 0.7], [0.5, 1.5], [R, 2.2], [R, L - 0.5], [R - 0.06, L - 0.12], [0, L]], bm = new T.MeshPhysicalMaterial({ color: col, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.1 }), mt = new T.MeshPhysicalMaterial({ color: 0xc9ccd2, metalness: 1, roughness: 0.2, envMapIntensity: 1.5 });
  const body = new T.Mesh(G3.lathe(T, P, 48), bm); g.add(body);
  const tip = new T.Mesh(new T.CylinderGeometry(0.1, 0.22, 0.5, 24), mt); tip.position.y = 0.05; g.add(tip); const ring = new T.Mesh(new T.CylinderGeometry(R + 0.015, R + 0.015, 0.18, 48), mt); ring.position.y = 2.3; g.add(ring); const ring2 = ring.clone(); ring2.position.y = L - 3.8; g.add(ring2);
  const cl = new T.Mesh(G3.rbox(T, 0.18, 5.8, 0.34, 0.05, 2), mt); cl.position.set(0, L - 3.1, R + 0.12); g.add(cl); const cb = new T.Mesh(new T.SphereGeometry(0.2, 16, 12), mt); cb.position.set(0, L - 0.35, R + 0.12); g.add(cb);
  const tc = G3.cv(1600, 160), tx = tc.getContext('2d'), wm = G3.artW(A.w, 900, LG.isDark(col) ? 'light' : 'black'); tx.save(); tx.translate(0, 160); tx.rotate(-Math.PI / 2); tx.drawImage(wm, 8, 8, 144, 144 * wm.height / wm.width); tx.restore();
  const dm = new T.MeshPhysicalMaterial({ map: G3.M.tex(T, (() => { const r = G3.cv(160, 700), q = r.getContext('2d'); const wk = G3.artW(A.w, 900, LG.isDark(col) ? 'light' : 'black'); const k = 560 / wk.width; q.translate(80, 640); q.rotate(-Math.PI / 2); q.drawImage(wk, 0, -wk.height * k / 2, 560, wk.height * k); return r; })()), transparent: true, roughness: 0.3, clearcoat: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  const dc = new T.Mesh(new T.CylinderGeometry(R + 0.012, R + 0.012, 7, 40, 1, true, -0.7, 1.4), dm); dc.position.y = 7.2; dc.rotation.y = -0.0; dc.renderOrder = 2; dc.castShadow = false; g.add(dc);
  G3.shade(g); dc.castShadow = false; return g;
};
G3.SCENES.push({
  id: 'notebook', name: 'Notebook & Pulpen', desc: 'Buku catatan hardcover dengan foil/emboss',
  vars: [G3.VARS_BG, { k: 'color', label: 'Cover', opts: [['brand', 'Warna brand'], ['black', 'Hitam'], ['cream', 'Krem'], ['navy', 'Navy']] }, { k: 'finish', label: 'Finishing', opts: [['foil', 'Foil emas'], ['silver', 'Foil perak'], ['emboss', 'Emboss'], ['print', 'Cetak']] }],
  build(T, rig, A, v) {
    const col = { brand: A.pal.p, black: '#1f2024', cream: '#e8dfcb', navy: '#1c2a4a' }[v.color] || A.pal.p, nb = G3.notebookBuild(T, A, { col, finish: v.finish, ribbon: A.pal.a }); nb.rotation.y = -0.22; nb.position.set(-2.2, 0, 0.5); rig.add(nb);
    const pen = G3.penBuild(T, A, { col: LG.isDark(col) ? '#e9e8e4' : (v.color === 'cream' ? A.pal.p : '#1d1f23') }); pen.rotation.z = Math.PI / 2; pen.rotation.y = 0; const sp = new T.Group(); sp.add(pen); sp.rotation.y = 0.5; pen.position.set(7.0, 0.55, 0); sp.position.set(12.6, 0, 6.5); rig.add(sp);
    rig.target.set(2.6, 0.8, 1.2);
  },
  cam: { az: 4, el: 52, dist: 66 }, stage: { fov: 26, dof: 0.18, key: [-40, 50, 7, 1.2], sky: 1.0, shadowS: 30, exposure: 0.82 }
});

/* ---------- ALAT TULIS (flat-lay) ---------- */
G3.paperDoc = (A, kind, W, H) => {
  const P = A.pal, c = G3.cv(W, H), x = c.getContext('2d'), s = W / 1260, ink = '#2b2e35', mut = '#6b7280', onP = LG.on(P.p, '#ffffff', '#101216'); x.fillStyle = '#fcfcfa'; x.fillRect(0, 0, W, H);
  const lgw = (kind === 'env' ? 330 : 440) * s, lg = G3.artW(A.hn, 900, 'full');
  if (kind === 'letter') {
    x.fillStyle = P.p; x.fillRect(0, 0, W, 16 * s); x.fillStyle = P.a || P.p; x.fillRect(0, 0, 160 * s, 16 * s);
    x.drawImage(lg, 90 * s, 80 * s, lgw, lgw * lg.height / lg.width);
    ['Jl. Merdeka No. 12', 'Jakarta Selatan 12110', '+62 21 5550 1234', 'hello@' + A.slug + '.id'].forEach((t, i) => G3.txtc(A, x, t, W - 90 * s, (96 + i * 30) * s, 21 * s, mut, { align: 'right' }));
    G3.txtc(A, x, 'Jakarta, 17 November 2026', 90 * s, 330 * s, 24 * s, ink, {}); G3.txtc(A, x, 'Kepada Yth.', 90 * s, 400 * s, 24 * s, ink, {}); G3.txtc(A, x, 'Bapak/Ibu Mitra Bisnis', 90 * s, 432 * s, 24 * s, ink, { bold: true }); G3.txtc(A, x, 'Perihal: Penawaran kerja sama', 90 * s, 500 * s, 24 * s, ink, { bold: true });
    let y = 570 * s; ['Dengan hormat,', ''].forEach(t => { if (t) G3.txtc(A, x, t, 90 * s, y, 24 * s, ink, {}); y += 40 * s; });
    const para = 'Terima kasih atas kesempatan yang diberikan kepada kami. Melalui surat ini kami ingin menyampaikan penawaran layanan terpadu yang dirancang untuk membantu bisnis Anda tumbuh lebih cepat, lebih efisien, dan lebih terukur. Tim kami siap mendampingi Anda di setiap tahap.';
    y = G3.wrapTxt(A, x, para, 90 * s, y, 23 * s, ink, W - 180 * s, 38 * s, {}) + 18 * s; y = G3.wrapTxt(A, x, para.slice(30), 90 * s, y, 23 * s, ink, W - 180 * s, 38 * s, {}) + 18 * s; y = G3.wrapTxt(A, x, 'Kami berharap dapat berdiskusi lebih lanjut mengenai kebutuhan Anda. Atas perhatian dan kerja samanya, kami ucapkan terima kasih.', 90 * s, y, 23 * s, ink, W - 180 * s, 38 * s, {}) + 30 * s;
    G3.txtc(A, x, 'Hormat kami,', 90 * s, y, 23 * s, ink, {}); x.strokeStyle = P.p; x.lineWidth = 3.2 * s; x.lineCap = 'round'; x.beginPath(); x.moveTo(90 * s, y + 90 * s); x.bezierCurveTo(130 * s, y + 20 * s, 160 * s, y + 130 * s, 210 * s, y + 60 * s); x.bezierCurveTo(240 * s, y + 20 * s, 250 * s, y + 100 * s, 310 * s, y + 70 * s); x.stroke(); G3.txtc(A, x, 'Alya Pratama', 90 * s, y + 150 * s, 24 * s, ink, { bold: true }); G3.txtc(A, x, 'Brand & Communication Manager', 90 * s, y + 182 * s, 20 * s, mut, {});
    x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(90 * s, H - 150 * s, W - 180 * s, 1.5 * s); G3.txtc(A, x, String(A.br.name), 90 * s, H - 104 * s, 20 * s, ink, { bold: true }); if (A.br.tagline) G3.txtc(A, x, A.br.tagline, 90 * s, H - 76 * s, 18 * s, mut, {}); G3.txtc(A, x, 'www.' + A.slug + '.id', W - 90 * s, H - 104 * s, 20 * s, P.p, { align: 'right', bold: true });
  } else if (kind === 'env') {
    x.drawImage(lg, 60 * s, 60 * s, lgw, lgw * lg.height / lg.width); ['Jl. Merdeka No. 12, Jakarta'].forEach((t, i) => G3.txtc(A, x, t, 60 * s, (60 + lgw * lg.height / lg.width + 44) * s, 17 * s, mut, {}));
    x.setLineDash([6 * s, 5 * s]); x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = 1.6 * s; G3.rr(x, W - 180 * s, 50 * s, 120 * s, 140 * s, 6 * s); x.stroke(); x.setLineDash([]); G3.txtc(A, x, 'PERANGKO', W - 120 * s, 126 * s, 13 * s, 'rgba(0,0,0,0.28)', { align: 'center', track: 0.12 });
    G3.txtc(A, x, 'Kepada Yth.', W * 0.42, H * 0.56, 24 * s, mut, {}); G3.txtc(A, x, 'Bapak/Ibu Mitra Bisnis', W * 0.42, H * 0.56 + 40 * s, 30 * s, ink, { bold: true }); ['Jl. Jenderal Sudirman No. 88', 'Jakarta Pusat 10220'].forEach((t, i) => G3.txtc(A, x, t, W * 0.42, H * 0.56 + 80 * s + i * 34 * s, 24 * s, ink, {}));
  } else {
    x.fillStyle = P.p; x.fillRect(0, H - 120 * s, W, 120 * s); const mk = G3.artW(A.m, 400, 'full'); x.drawImage(mk, 90 * s, 80 * s, 120 * s, 120 * s * mk.height / mk.width); G3.txtc(A, x, 'Salam hangat,', 240 * s, 150 * s, 54 * s, ink, { head: true }); G3.txtc(A, x, String(A.br.name), 240 * s, 196 * s, 24 * s, P.p, { bold: true });
    [['www.' + A.slug + '.id', 90], ['+62 21 5550 1234', 460], ['hello@' + A.slug + '.id', 780]].forEach(t => G3.txtc(A, x, t[0], t[1] * s, H - 48 * s, 22 * s, onP, { bold: true }));
  }
  return c;
};
G3.paperSheet = (T, A, kind, w, d, th) => { const ppc = 60, c = G3.paperDoc(A, kind, Math.round(w * ppc), Math.round(d * ppc)), pb = G3.M.tex(T, G3.paperBump(), { lin: 1, rep: [3, 4] }), top = new T.MeshPhysicalMaterial({ map: G3.M.tex(T, c), roughness: 0.78, bumpMap: pb, bumpScale: 0.003, envMapIntensity: 0.5, sheen: 0.1 }), edge = new T.MeshStandardMaterial({ color: '#f1efe9', roughness: 0.9 }), bot = new T.MeshStandardMaterial({ color: '#f6f5f1', roughness: 0.9 }); const m = new T.Mesh(G3.rbox(T, w, th, d, 0.006, 1), [edge, edge, top, bot, edge, edge]); m.position.y = th / 2; return G3.shade(m); };
G3.SCENES.push({
  id: 'stationery', name: 'Alat Tulis', desc: 'Kop surat, amplop & slip (flat-lay)',
  vars: [G3.bgVar('stone')],
  build(T, rig, A, v) {
    const L = G3.paperSheet(T, A, 'letter', 21, 29.7, 0.03); L.rotation.y = 0.03; L.position.set(-12.5, 0, 0.6); rig.add(L);
    const E = G3.paperSheet(T, A, 'env', 22, 11, 0.025); E.rotation.y = -0.2; E.position.set(12.4, 0, -9.0); rig.add(E);
    const Sl = G3.paperSheet(T, A, 'slip', 21, 9.9, 0.03); Sl.rotation.y = 0.09; Sl.position.set(11.8, 0, 4.2); rig.add(Sl);
    const cd = G3.boxCard ? G3.boxCard(T, A) : null; if (cd) { cd.position.set(18.5, 0, 15); rig.add(cd); }
    rig.target.set(0.4, 0, -0.2);
  },
  cam: { az: 0, el: 78, dist: 80 }, stage: { fov: 26, dof: 0.1, key: [-36, 50, 7, 1.2], sky: 1.0, shadowS: 46, exposure: 0.84 }
});
