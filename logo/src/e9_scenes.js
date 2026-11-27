/* ================= Panggung & adegan mockup 3D ================= */
/* aset brand per spec (di-cache): lockup, mark, font, ... */
G3.assets = (spec, br) => {
  const key = JSON.stringify([spec, br.name, br.tagline]); if (G3._as && G3._as.k === key) return G3._as.a;
  const A = { spec, br, pal: spec.pal, fh: LG.fsync(spec.f[0], spec.f[1]), fb: LG.fsync(spec.f[2], spec.f[3]), fh7: LG.fsync(spec.f[0], Math.max(spec.f[1], 700)) || LG.fsync(spec.f[0], spec.f[1]) };
  const s2 = Object.assign({}, spec, { tg: false }); A.h = LG.lock(spec, br, 'h'); A.hn = LG.lock(s2, br, 'h'); A.v = LG.lock(spec, br, 'v'); A.vn = LG.lock(s2, br, 'v'); A.m = LG.lock(spec, br, 'm'); A.w = LG.lock(s2, br, 'w'); A.app = LG.appIcon(spec, br); try { A.e = LG.emblem(spec, br); } catch (e) { A.e = null; }
  A.slug = LG.words(br.name).toLowerCase().replace(/[^a-z0-9]+/g, '') || 'brand'; A.dark = LG.isDark(spec.pal.p);
  G3._as = { k: key, a: A }; return A;
};
G3.txtc = (A, ctx, str, x, y, size, col, o) => { o = o || {}; const f = o.head ? A.fh : (o.bold ? A.fh7 : A.fb); return G3.txt(ctx, f || A.fb || A.fh, str, x, y, size, col, o); };

/* panggung: backdrop, lampu, kamera */
G3.stage = (T, o) => {
  o = Object.assign({ bg: '#e7e4df', key: [-38, 46, 8, 2.6], sky: 0.55, fov: 30, az: 18, el: 34, dist: 40, target: [0, 1, 0], dof: 0.3, exposure: 1, vig: 0.16, W: 1600, zf: 220, zb: 70, R: 60, H: 220, tint: 1 }, o || {});
  const scene = new T.Scene(), group = new T.Group(); scene.add(group); const bg = new T.Color(o.bg);
  const bm = new T.MeshPhysicalMaterial({ color: bg, roughness: 0.93, metalness: 0, bumpMap: G3.M.tex(T, G3.paperBump(), { lin: 1, rep: [34, 14] }), bumpScale: 0.0025, envMapIntensity: 0.3 });
  const back = new T.Mesh(G3.cyc(T, o.W, o.zf, o.zb, o.R, o.H), bm); back.receiveShadow = true; scene.add(back);
  const key = new T.DirectionalLight(0xfff6ec, o.key[3]); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); const S = o.shadowS || 46; Object.assign(key.shadow.camera, { left: -S, right: S, top: S, bottom: -S, near: 20, far: 520 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.06; key.shadow.radius = 2.2; key.shadow.camera.updateProjectionMatrix();
  scene.add(key); scene.add(key.target);
  let sky = null; if (o.sky > 0) { sky = new T.DirectionalLight(0xeaf1ff, o.sky); sky.castShadow = true; sky.shadow.mapSize.set(1024, 1024); Object.assign(sky.shadow.camera, { left: -S, right: S, top: S, bottom: -S, near: 20, far: 520 }); sky.shadow.bias = -0.0008; sky.shadow.normalBias = 0.08; sky.shadow.radius = 4; sky.shadow.camera.updateProjectionMatrix(); scene.add(sky); scene.add(sky.target); }
  const cam = new T.PerspectiveCamera(o.fov, 1.5, 1, 900); const rig = { T, scene, group, cam, key, sky, back, backMat: bm, keyAz: o.key[0], keyEl: o.key[1], keyRad: o.key[2], dof: o.dof, skyMin: o.skyMin, exposure: o.exposure, vig: o.vig, bgc: bg.getHex(), target: new T.Vector3(...o.target), orbit: { az: o.az, el: o.el, dist: o.dist }, o, camPos: new T.Vector3(), N: 64 };
  rig.fitK = 1; rig.setOrbit = (az, el, dist) => { const ob = rig.orbit; if (az != null) ob.az = Math.max(o.az - 80, Math.min(o.az + 80, az)); if (el != null) ob.el = Math.max(4, Math.min(88, el)); if (dist != null) ob.dist = Math.max(o.dist * 0.35, Math.min(o.dist * 2.2, dist)); const a = ob.az * Math.PI / 180, e = ob.el * Math.PI / 180, d = ob.dist * rig.fitK; rig.camPos.set(rig.target.x + d * Math.cos(e) * Math.sin(a), rig.target.y + d * Math.sin(e), rig.target.z + d * Math.cos(e) * Math.cos(a)); };
  rig.setAspect = a => { rig.aspect = a; cam.aspect = a; cam.updateProjectionMatrix(); rig.fitK = Math.max(1, 1.5 / a); rig.setOrbit(); };
  rig.setBg = hex => { bg.set(hex); rig.bgc = bg.getHex(); };
  rig.setOrbit(); rig.add = (m, cast, recv) => { m.traverse(n => { if (n.isMesh) { n.castShadow = cast !== false; n.receiveShadow = recv !== false; } }); group.add(m); return m; }; return rig;
};
/* bayangan kontak lembut (blob) di lantai */
G3.blob = (T, w, d, a, x, z, rot, y) => { const c = G3.cache('blob', () => { const k = G3.cv(128, 128), g = k.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.45, 'rgba(0,0,0,0.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return k; }); const t = G3.M.tex(T, c, { lin: 1 }); const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: t, transparent: true, opacity: a, depthWrite: false, color: 0x000000, toneMapped: true })); m.rotation.x = -Math.PI / 2; m.rotation.z = rot || 0; m.position.set(x || 0, y == null ? 0.012 : y, z || 0); m.renderOrder = 1; return m; };
G3.rnd = (seed) => LG.rng(seed);
G3.bgOf = (A, k) => ({ light: '#d4cfc8', warm: '#e6dccd', cool: '#dfe4ea', dark: '#202228', stone: '#b9b4ac', brandL: LG.mix(A.pal.p, '#ffffff', 0.84), brand: A.pal.p, mid: '#b7b3ad' })[k || 'light'] || '#e8e5e0';
G3.VARS_BG = { k: 'bg', label: 'Latar', opts: [['light', 'Terang'], ['warm', 'Hangat'], ['cool', 'Sejuk'], ['stone', 'Abu batu'], ['brandL', 'Tint brand'], ['brand', 'Warna brand'], ['dark', 'Gelap']] };
G3.bgVar = d => { const o = G3.VARS_BG.opts, f = o.find(q => q[0] === d); return Object.assign({}, G3.VARS_BG, { opts: [f].concat(o.filter(q => q !== f)) }); };

/* ============ ADEGAN 1: KARTU NAMA ============ */
G3.SCENES.push({
  id: 'cards', name: 'Kartu Nama', desc: 'Tumpukan kartu cetak premium',
  vars: [G3.VARS_BG, { k: 'finish', label: 'Finishing', opts: [['print', 'Cetak'], ['foil', 'Foil emas'], ['silver', 'Foil perak'], ['emboss', 'Emboss']] }, { k: 'side', label: 'Sisi atas', opts: [['front', 'Depan'], ['back', 'Belakang']] }],
  build(T, rig, A, v) {
    const P = A.pal, W = 8.5, Hh = 5.5, TH = 0.045, S = 1700, SH = Math.round(S * Hh / W), foil = v.finish === 'foil' || v.finish === 'silver', emb = v.finish === 'emboss';
    // --- kanvas depan ---
    const front = G3.cv(S, SH), fx = front.getContext('2d'); fx.fillStyle = '#fbfaf8'; fx.fillRect(0, 0, S, SH);
    const lw = 680, lk = G3.art(A.hn, lw, lw * A.hn.H / A.hn.W, {}), lx = 130, ly = 120;
    if (!foil) fx.drawImage(lk, lx, ly);
    const m = 130, by = SH - 400; G3.txtc(A, fx, 'Alya Pratama', m, by, 104, P.i, { head: true }); G3.txtc(A, fx, 'Brand & Communication Manager', m, by + 80, 50, P.p, {});
    fx.fillStyle = P.p; fx.fillRect(m, by + 128, 150, 7);
    ['+62 812 3456 7890', 'hello@' + A.slug + '.id', 'www.' + A.slug + '.id', 'Jl. Merdeka No. 12, Jakarta Selatan'].forEach((t, i) => G3.txtc(A, fx, t, m, by + 215 + i * 68, 44, '#2f3238', {}));
    const markC = G3.art(A.m, 260, 260, { v: 'full' }); fx.drawImage(markC, S - 130 - 330, SH - 130 - 330, 330, 330 * markC.height / markC.width);
    // --- kanvas belakang ---
    const back = G3.cv(S, SH), bx = back.getContext('2d'); bx.fillStyle = P.p; bx.fillRect(0, 0, S, SH); const gr = bx.createLinearGradient(0, 0, S, SH); gr.addColorStop(0, 'rgba(255,255,255,0.10)'); gr.addColorStop(1, 'rgba(0,0,0,0.14)'); bx.fillStyle = gr; bx.fillRect(0, 0, S, SH);
    const lv = LG.on(P.p) === '#ffffff' ? 'light' : 'black', mk2 = G3.art(A.m, 640, 640, { v: lv }); bx.drawImage(mk2, S / 2 - 250, SH / 2 - 300, 500, 500 * mk2.height / mk2.width);
    if (br2(A)) G3.txtc(A, bx, br2(A).toUpperCase(), S / 2, SH - 120, 36, lv === 'light' ? 'rgba(255,255,255,0.85)' : 'rgba(16,18,22,0.8)', { align: 'center', track: 0.22 });
    // topeng logo (foil / emboss)
    const mask = G3.cv(S, SH), mx = mask.getContext('2d'); mx.fillStyle = '#000'; mx.fillRect(0, 0, S, SH); const lm = G3.art(A.hn, lw, lw * A.hn.H / A.hn.W, { v: 'light' }); mx.drawImage(lm, lx, ly);
    const tF = G3.M.tex(T, front), tB = G3.M.tex(T, back), pb = G3.lin(T, G3.tiled(G3.paperBump(), S, SH, 3, 2)), edge = new T.Color('#f2efe9');
    const embTex = emb ? (() => { const b = G3.cv(S / 2, SH / 2), q = b.getContext('2d'); q.filter = 'blur(3px)'; q.fillStyle = '#000'; q.fillRect(0, 0, S / 2, SH / 2); q.drawImage(mask, 0, 0, S / 2, SH / 2); return G3.M.tex(T, b, { lin: 1 }); })() : null;
    const face = (tex, bump, bs) => new T.MeshPhysicalMaterial({ map: tex, roughness: 0.6, metalness: 0, clearcoat: 0.1, clearcoatRoughness: 0.45, bumpMap: bump || pb, bumpScale: bump ? bs : 0.0035, envMapIntensity: 0.45 });
    const sd = new T.MeshStandardMaterial({ color: edge, roughness: 0.92, envMapIntensity: 0.6 });
    const mat = (t1, t2, b1) => [sd, sd, face(t1, b1, 0.03), face(t2), sd, sd];
    const geo = G3.rbox(T, W, TH, Hh, 0.012, 2), N = 14, r = G3.rnd(3), stack = new T.Group(); rig.group.add(stack);
    const topFront = v.side !== 'back', fm = () => new T.MeshPhysicalMaterial({ color: v.finish === 'silver' ? 0xdfe4ea : 0xe7b650, metalness: 1, roughness: 0.26, envMapIntensity: 2.0, bumpMap: G3.lin(T, G3.tiled(G3.paperBump(), S, SH, 3, 4)), bumpScale: 0.02, alphaMap: G3.M.tex(T, mask, { lin: 1 }), alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    for (let i = 0; i < N; i++) { const top = i === N - 1, cm = new T.Mesh(geo, top ? mat(topFront ? tF : tB, topFront ? tB : tF, topFront ? embTex : null) : mat(tB, tB)); cm.position.set((r() - 0.5) * 0.09, TH / 2 + i * (TH + 0.003), (r() - 0.5) * 0.09); cm.rotation.y = (r() - 0.5) * 0.03; cm.castShadow = cm.receiveShadow = true; stack.add(cm); }
    const topY = TH / 2 + (N - 1) * (TH + 0.003) + TH / 2;
    if (foil && topFront) { const fp = new T.Mesh(new T.PlaneGeometry(W, Hh), fm()); fp.rotation.x = -Math.PI / 2; fp.position.set(0, topY + 0.004, 0); fp.receiveShadow = true; stack.add(fp); }
    stack.position.set(2.5, 0, -0.5); stack.rotation.y = -0.2;
    // kartu lepas (sisi berlawanan)
    const lc = new T.Group(); rig.group.add(lc); const c1 = new T.Mesh(geo, mat(topFront ? tB : tF, topFront ? tF : tB, topFront ? null : embTex)); c1.position.y = TH / 2; c1.castShadow = c1.receiveShadow = true; lc.add(c1);
    if (foil && !topFront) { const fp = new T.Mesh(new T.PlaneGeometry(W, Hh), fm()); fp.rotation.x = -Math.PI / 2; fp.position.y = TH + 0.004; lc.add(fp); }
    lc.position.set(-3.9, 0, 2.3); lc.rotation.y = 0.36;
    rig.group.add(G3.blob(T, 13, 8.4, 0.3, 2.6, -0.4, -0.2)); rig.group.add(G3.blob(T, 10.6, 7.4, 0.26, -3.9, 2.3, 0.36));
    rig.target.set(-0.3, 0.1, 0.9);
  },
  cam: { az: 6, el: 40, dist: 23 }, stage: { fov: 28, dof: 0.2, key: [-42, 50, 7, 1.15], sky: 1.0, shadowS: 26, exposure: 0.8 }
});
function br2(A) { return A.br.tagline ? String(A.br.tagline) : ''; }

/* ============ API tingkat atas ============ */
G3.defaults = def => { const v = {}; (def.vars || []).forEach(x => v[x.k] = x.opts[0][0]); return v; };
G3.make = (T, def, A, v) => {
  v = Object.assign(G3.defaults(def), v || {}); const st = Object.assign({}, def.stage, { bg: G3.bgOf(A, v.bg), az: def.cam.az, el: def.cam.el, dist: def.cam.dist });
  if (v.bg === 'dark') { st.exposure = (def.stage.exposure || 1) * 1.0; }
  const rig = G3.stage(T, st); rig.def = def; rig.v = v; def.build(T, rig, A, v); rig.setOrbit(rig.orbit.az, rig.orbit.el, rig.orbit.dist); return rig;
};
G3.sceneById = id => G3.SCENES.find(s => s.id === id);
