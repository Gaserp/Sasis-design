/* ================= Adegan 3D: mug, kardus pengiriman, cup ================= */
G3.rr = (x, X, Y, W, H, R) => { R = Math.max(0, Math.min(R, W / 2, H / 2)); x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); };
G3.lin = (T, c, o) => G3.M.tex(T, c, Object.assign({ lin: 1 }, o || {}));
G3.shade = (o, cast, recv) => { o.traverse(n => { if (n.isMesh) { n.castShadow = cast !== false; n.receiveShadow = recv !== false; } }); return o; };
G3.inkOn = (col, A) => LG.isDark(col) ? 'light' : 'full';
/* kanvas logo dengan rasio mengikuti scene */
G3.artW = (sc, w, v) => { const h = Math.max(2, Math.round(w * sc.H / sc.W)); return G3.art(sc, w, h, { v: v || 'full' }); };

/* ---------- MUG ---------- */
G3.mugBuild = (T, A, o) => {
  const H = o.H || 9.6, Rt = o.Rt || 4.15, Rb = o.Rb || 3.8, w = 0.36, P = [], g = new T.Group(), ro = y => Rb + (Rt - Rb) * y / H, ri = y => ro(y) - w;
  const arc = (cx, cy, r, a0, a1, n) => { for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; P.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
  arc(Rb - 0.55, 0.55, 0.55, -90, 0, 8); P.push([Rt, H - w / 2]); arc(Rt - w / 2, H - w / 2, w / 2, 0, 180, 10); P.push([ri(1.0), 1.0]); arc(ri(1.0) - 0.5, 1.0, 0.5, 0, -90, 8); P.unshift([0, 0]); P.push([0, 0.5]);
  const col = new T.Color(o.col), gl = new T.MeshPhysicalMaterial({ color: col, roughness: 0.13, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.035, envMapIntensity: 1.15, side: T.DoubleSide });
  g.add(new T.Mesh(G3.lathe(T, P, 120), gl));
  const hy = k => H * k, hc = new T.CatmullRomCurve3([[ro(hy(0.8)) - 0.2, hy(0.8)], [ro(hy(0.8)) + 0.9, hy(0.86)], [Rt + 2.2, hy(0.72)], [Rt + 2.5, hy(0.48)], [Rt + 1.9, hy(0.27)], [ro(hy(0.2)) + 0.9, hy(0.17)], [ro(hy(0.2)) - 0.2, hy(0.2)]].map(p => new T.Vector3(p[0], p[1], 0)), false, 'centripetal');
  const hg = new T.TubeGeometry(hc, 56, 0.5, 20, false); hg.scale(1, 1, 1.12); g.add(new T.Mesh(hg, gl));
  if (o.coffee) { const y = H - 1.5, cc = G3.cache('crema', () => { const c = G3.cv(256, 256), x = c.getContext('2d'), gr = x.createRadialGradient(128, 128, 6, 128, 128, 128); gr.addColorStop(0, '#6b3f22'); gr.addColorStop(0.55, '#3d2314'); gr.addColorStop(0.9, '#25130a'); gr.addColorStop(1, '#1c0e07'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); return c; }); const cf = new T.Mesh(new T.CircleGeometry(ri(y) - 0.03, 72), new T.MeshPhysicalMaterial({ map: G3.M.tex(T, cc), roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1 })); cf.rotation.x = -Math.PI / 2; cf.position.y = y; g.add(cf); }
  // dekal logo melengkung (menghadap kamera setelah rotasi grup)
  const sc = o.deco || A.vn, ar = sc.W / sc.H, hd = Math.min(4.2, 6.0 / ar), wd = hd * ar, yc = H * 0.5, Rm = ro(yc), arcDeg = wd / Rm * 180 / Math.PI;
  const dm = new T.MeshPhysicalMaterial({ map: G3.M.tex(T, G3.artW(sc, 900, o.ink || G3.inkOn(o.col, A))), transparent: true, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, side: T.FrontSide });
  const dg = new T.CylinderGeometry(ro(yc + hd / 2) + 0.012, ro(yc - hd / 2) + 0.012, hd, 64, 1, true, (-arcDeg / 2 - (o.ry || 0) * 180 / Math.PI) * Math.PI / 180, arcDeg * Math.PI / 180), dc = new T.Mesh(dg, dm); dc.position.y = yc; dc.renderOrder = 2; g.add(dc);
  G3.shade(g); dc.castShadow = false; g.rotation.y = o.ry || 0; return g;
};
G3.SCENES.push({
  id: 'mug', name: 'Mug Keramik', desc: 'Sepasang mug glossy dengan kopi',
  vars: [G3.VARS_BG, { k: 'color', label: 'Warna mug', opts: [['white', 'Putih'], ['brand', 'Warna brand'], ['black', 'Hitam'], ['cream', 'Krem']] }, { k: 'coffee', label: 'Isi', opts: [['yes', 'Kopi'], ['no', 'Kosong']] }],
  build(T, rig, A, v) {
    const cols = { white: '#f3f1ed', cream: '#ebe0ca', black: '#1d1f23', brand: A.pal.p }, c1 = cols[v.color] || cols.white, alt = (v.color === 'brand' || v.color === 'black') ? '#f3f1ed' : A.pal.p;
    const m1 = G3.mugBuild(T, A, { col: c1, coffee: v.coffee !== 'no', ry: Math.PI - 0.3 }); m1.position.set(-4.9, 0, 0.9); rig.add(m1);
    const m2 = G3.mugBuild(T, A, { col: alt, coffee: v.coffee !== 'no', ry: -0.25, H: 9.1, Rt: 4.0, Rb: 3.7 }); m2.position.set(5.0, 0, -1.9); rig.add(m2);
    rig.target.set(0.3, 4.3, 0);
  },
  cam: { az: 6, el: 20, dist: 47 }, stage: { fov: 24, dof: 0.1, key: [-42, 46, 7, 1.2], sky: 1.0, shadowS: 20, exposure: 0.8 }
});

/* ---------- KARDUS PENGIRIMAN ---------- */
G3.boxFaces = (T, A, o) => {
  const w = o.w, h = o.h, d = o.d, ppc = o.ppc || 52, kr = G3.kraft(), kb = G3.kraftBump(), P = A.pal;
  const mk = (W, Hh, draw) => {
    const map = G3.cv(W, Hh), mx = map.getContext('2d'); mx.drawImage(kr, 0, 0, W, Hh);
    const rg = G3.cv(W, Hh), rx = rg.getContext('2d'); rx.fillStyle = '#e4e4e4'; rx.fillRect(0, 0, W, Hh);
    const bm = G3.cv(W, Hh), bx = bm.getContext('2d'); bx.drawImage(kb, 0, 0, W, Hh);
    draw({ map: mx, rough: rx, bump: bx, W, H: Hh }); return { map: G3.M.tex(T, map), rough: G3.lin(T, rg), bump: G3.lin(T, bm) };
  };
  const tcol = o.tape === 'white' ? '#f2f1ee' : (o.tape === 'clear' ? null : P.p), tw = 4.8 * ppc;
  const tapeBand = (c, x, y, W, Hh, vert) => {
    if (tcol) { c.map.fillStyle = tcol; c.map.fillRect(x, y, W, Hh); const lv = LG.isDark(tcol) ? 'light' : 'black', ink = G3.artW(A.w, 420, lv); const lh = (vert ? W : Hh) * 0.42, lwid = lh * ink.width / ink.height, gap = lwid * 1.7; c.map.save(); c.map.globalAlpha = 0.9; if (!vert) { for (let px = x + gap * 0.3; px < x + W - lwid; px += lwid + gap) c.map.drawImage(ink, px, y + Hh / 2 - lh / 2, lwid, lh); } else { c.map.translate(x + W / 2, y); c.map.rotate(Math.PI / 2); for (let px = gap * 0.3; px < Hh - lwid; px += lwid + gap) c.map.drawImage(ink, px, -lh / 2, lwid, lh); } c.map.restore(); }
    else { c.map.fillStyle = 'rgba(255,248,235,0.20)'; c.map.fillRect(x, y, W, Hh); }
    c.rough.fillStyle = '#323232'; c.rough.fillRect(x, y, W, Hh); c.bump.fillStyle = '#808080'; c.bump.fillRect(x, y, W, Hh); c.bump.fillStyle = '#9a9a9a'; if (vert) { c.bump.fillRect(x, y, 2, Hh); c.bump.fillRect(x + W - 2, y, 2, Hh); } else { c.bump.fillRect(x, y, W, 2); c.bump.fillRect(x, y + Hh - 2, W, 2); }
    c.map.fillStyle = 'rgba(0,0,0,0.10)'; if (vert) { c.map.fillRect(x, y, 2, Hh); c.map.fillRect(x + W - 2, y, 2, Hh); } else { c.map.fillRect(x, y, W, 2); c.map.fillRect(x, y + Hh - 2, W, 2); }
  };
  const ink = (c, fn) => { c.map.save(); c.map.globalCompositeOperation = 'multiply'; c.map.globalAlpha = 0.9; fn(); c.map.restore(); };
  const inkV = o.ink === 'brand' ? 'full' : 'black', arrows = (c, cx, cy, s) => { c.map.save(); c.map.fillStyle = '#25211d'; for (const dx of [-s * 0.62, s * 0.62]) { c.map.beginPath(); c.map.moveTo(cx + dx, cy - s); c.map.lineTo(cx + dx + s * 0.5, cy - s * 0.3); c.map.lineTo(cx + dx + s * 0.18, cy - s * 0.3); c.map.lineTo(cx + dx + s * 0.18, cy + s); c.map.lineTo(cx + dx - s * 0.18, cy + s); c.map.lineTo(cx + dx - s * 0.18, cy - s * 0.3); c.map.lineTo(cx + dx - s * 0.5, cy - s * 0.3); c.map.closePath(); c.map.fill(); } c.map.restore(); };
  const label = (c, x, y, W, Hh) => {
    c.map.save(); c.map.shadowColor = 'rgba(40,24,10,0.55)'; c.map.shadowBlur = 8; c.map.shadowOffsetY = 3; c.map.fillStyle = '#fbfbf8'; G3.rr(c.map, x, y, W, Hh, 5); c.map.fill(); c.map.restore();
    c.rough.fillStyle = '#6a6a6a'; c.rough.fillRect(x, y, W, Hh); c.bump.fillStyle = '#808080'; c.bump.fillRect(x, y, W, Hh);
    const fb = A.fb || A.fh, s = W / 300; c.map.fillStyle = '#16181c'; c.map.fillRect(x + 10 * s, y + 10 * s, W - 20 * s, 2 * s);
    G3.txtc(A, c.map, 'KIRIM KE', x + 14 * s, y + 38 * s, 13 * s, '#555a63', { track: 0.1 }); G3.txtc(A, c.map, 'PT Maju Bersama Sejahtera', x + 14 * s, y + 66 * s, 17.5 * s, '#16181c', { bold: true }); G3.txtc(A, c.map, 'Jl. Sudirman No. 88, Jakarta Pusat 10220', x + 14 * s, y + 90 * s, 14 * s, '#2e3138', {});
    G3.txtc(A, c.map, 'DARI  ' + String(A.br.name).toUpperCase(), x + 14 * s, y + 118 * s, 12 * s, '#555a63', { track: 0.06 }); c.map.fillStyle = '#16181c'; c.map.fillRect(x + 10 * s, y + 128 * s, W - 20 * s, 2 * s);
    const r = LG.rng(77); let bxp = x + 16 * s; const by = y + 140 * s, bh = Hh - 176 * s; while (bxp < x + W - 24 * s) { const bw = (r() < 0.5 ? 1 : 2.2) * s * 1.5; c.map.fillRect(bxp, by, bw, bh); bxp += bw + (r() < 0.5 ? 1 : 2) * s * 1.5; }
    G3.txtc(A, c.map, 'SDS 0023 8841 7790 ID', x + W / 2, y + Hh - 14 * s, 13 * s, '#16181c', { align: 'center', track: 0.12 });
  };
  const F = {};
  F.front = mk(Math.round(w * ppc), Math.round(h * ppc), c => { const lw = Math.round(w * ppc * 0.52), art = G3.artW(A.hn, lw, inkV); ink(c, () => c.map.drawImage(art, (c.W - lw) / 2 - w * ppc * 0.1, c.H * 0.28, lw, lw * art.height / art.width)); ink(c, () => { G3.txtc(A, c.map, 'HANDLE WITH CARE  ·  SIMPAN DI TEMPAT KERING', (c.W - lw) / 2 - w * ppc * 0.1, c.H * 0.28 + lw * art.height / art.width + 0.07 * c.H, c.H * 0.045, '#2a2622', { track: 0.12 }); }); arrows(c, c.W * 0.82, c.H * 0.28, c.H * 0.06); ink(c, () => G3.txtc(A, c.map, 'THIS SIDE UP', c.W * 0.82, c.H * 0.46, c.H * 0.04, '#2a2622', { align: 'center', track: 0.14 })); label(c, c.W * 0.60, c.H * 0.58, c.W * 0.32, c.H * 0.36); });
  F.back = mk(Math.round(w * ppc), Math.round(h * ppc), c => { const mk0 = G3.artW(A.m, 220, inkV), s = c.H * 0.2; ink(c, () => { for (let yy = 0; yy < 4; yy++) for (let xx = 0; xx < 7; xx++) c.map.drawImage(mk0, (xx + (yy % 2) * 0.5) * (c.W / 6.4) + c.W * 0.02, yy * (c.H / 3.7) + c.H * 0.05, s, s * mk0.height / mk0.width); }); });
  F.end = mk(Math.round(d * ppc), Math.round(h * ppc), c => { ink(c, () => { const lw = c.W * 0.5, art = G3.artW(A.v, 520, inkV), s = Math.min(lw, c.H * 0.6 * art.width / art.height); c.map.drawImage(art, (c.W - s) / 2, c.H * 0.2, s, s * art.height / art.width); }); tapeBand(c, (c.W - tw) / 2, 0, tw, 6 * ppc, true); });
  F.top = mk(Math.round(w * ppc), Math.round(d * ppc), c => { const sy = c.H / 2; c.map.fillStyle = 'rgba(40,24,10,0.32)'; c.map.fillRect(0, sy - 2, c.W, 4); c.bump.fillStyle = '#303030'; c.bump.fillRect(0, sy - 2, c.W, 4); c.bump.fillStyle = '#9a9a9a'; c.bump.fillRect(0, sy - 4, c.W, 2); c.bump.fillRect(0, sy + 2, c.W, 2); tapeBand(c, 0, sy - tw / 2, c.W, tw, false); });
  F.bot = mk(Math.round(w * ppc / 2), Math.round(d * ppc / 2), () => { });
  return F;
};
G3.boxBuild = (T, A, o) => {
  const F = G3.boxFaces(T, A, o), M = f => new T.MeshPhysicalMaterial({ map: f.map, roughnessMap: f.rough, roughness: 1, bumpMap: f.bump, bumpScale: 0.012, metalness: 0, clearcoat: 0.0, envMapIntensity: 0.5, sheen: 0.2, sheenRoughness: 0.9, sheenColor: new T.Color('#e8d2b0') });
  const mats = [M(F.end), M(F.end), M(F.top), M(F.bot), M(F.front), M(F.back)], g = new T.Mesh(G3.rbox(T, o.w, o.h, o.d, 0.22, 3), mats); g.position.y = o.h / 2; return G3.shade(g);
};
G3.SCENES.push({
  id: 'box', name: 'Kardus Pengiriman', desc: 'Kardus kraft bermerek dengan lakban & label resi',
  vars: [G3.VARS_BG, { k: 'tape', label: 'Lakban', opts: [['brand', 'Warna brand'], ['white', 'Putih'], ['clear', 'Bening']] }, { k: 'ink', label: 'Tinta cetak', opts: [['black', 'Hitam'], ['brand', 'Warna brand']] }],
  build(T, rig, A, v) {
    const b1 = G3.boxBuild(T, A, { w: 30, h: 17, d: 22, tape: v.tape, ink: v.ink }); b1.rotation.y = -0.32; b1.position.set(3.0, 8.5, 3.0); rig.add(b1);
    const b2 = G3.boxBuild(T, A, { w: 20, h: 12, d: 16, tape: v.tape, ink: v.ink, ppc: 46 }); b2.rotation.y = 0.38; b2.position.set(-14.5, 6.0, -8.5); rig.add(b2);
    rig.target.set(-2.0, 5.0, 0.5);
  },
  cam: { az: 16, el: 28, dist: 112 }, stage: { fov: 22, dof: 0.35, key: [-44, 48, 7, 1.2], sky: 1.0, shadowS: 52, exposure: 0.82 }
});
