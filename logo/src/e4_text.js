/* ================= Teks, wordmark, monogram, lockup ================= */
LG.words = n => String(n || '').trim().replace(/\s+/g, ' ');
LG.initials = n => { const w = LG.words(n).split(' ').filter(Boolean); if (!w.length) return 'A'; if (w.length === 1) return w[0].slice(0, 1).toUpperCase(); return (w[0][0] + w[1][0]).toUpperCase(); };
LG.caseFix = (s, cs) => cs === 'upper' ? s.toUpperCase() : cs === 'lower' ? s.toLowerCase() : cs === 'title' ? s.replace(/\S+/g, w => w[0].toUpperCase() + w.slice(1).toLowerCase()) : s;
LG.isScript = id => (LGF[id] || [])[1] === 'scr';
LG.recolor = (items, fn) => items.map(L => Object.assign({}, L, { c: fn(L.c) }));
const _bb = cm => LG.bboxCm(cm) || [0, 0, 0, 0];
const _shift = (cm, dx, dy, k) => LG.tr(cm, [k || 1, 0, 0, k || 1, dx, dy]);

/* wordmark: items + metrik; baseline y=0, mulai x=0 */
LG.word = (sp, name, o) => {
  o = o || {}; const f = LG.fsync(sp.f[0], sp.f[1]); if (!f) throw new Error('font belum dimuat: ' + sp.f[0]);
  const f2 = (sp.wc === 'duo' && sp.f[4]) ? (LG.fsync(sp.f[0], sp.f[4]) || f) : f, size = 100, tr = LG.isScript(sp.f[0]) ? 0 : (sp.tr || 0);
  let txt = LG.caseFix(LG.words(name), sp.cs); const items = []; let x = 0, capH = 0, xH = 0, asc = 0, desc = 0;
  const run = (str, font, role) => { if (!str) return; const T = LG.text(font, str, size, { track: tr }); items.push(LG.L(_shift(T.cm, x, 0), role)); x += T.w; capH = Math.max(capH, T.capH); xH = Math.max(xH, T.xH); asc = Math.max(asc, T.asc); desc = Math.max(desc, T.desc); };
  const space = () => { const sg = f.charToGlyph(' '); x += (sg.advanceWidth || f.unitsPerEm * 0.25) * size / f.unitsPerEm + tr; };
  const roleMain = sp.wc === 'prim' ? 'p' : 'i';
  if (sp.wc === 'duo' && txt.indexOf(' ') > 0) { const i = txt.indexOf(' '); run(txt.slice(0, i), f, 'p'); space(); run(txt.slice(i + 1), f2, 'i'); }
  else { run(txt, f, roleMain); if (sp.dot && !/[.!?]$/.test(txt)) run('.', f, 'a'); }
  const bb = LG.bounds(items) || [0, 0, 1, 1];
  return { items, w: x, capH, xH, asc, desc, bb };
};
/* tagline: lebar disamakan dgn wordmark bila memungkinkan */
LG.tagline = (sp, text, targetW, capRef) => {
  const f = LG.fsync(sp.f[2], sp.f[3]); if (!f || !text) return null; const up = !LG.isScript(sp.f[2]) && sp.tu !== false;
  const str = up ? String(text).toUpperCase() : String(text), size = capRef * 0.5 / (0.7), base = LG.text(f, str, size, { track: 0 }); let tr = up ? 0.16 : 0.02;
  let T = LG.text(f, str, size, { track: tr });
  if (targetW && up && T.w > 0) { const n = str.length - 1, need = (targetW - base.w) / Math.max(1, n) / size; if (need > 0.03 && need < 0.34) { tr = need; T = LG.text(f, str, size, { track: tr }); } else if (T.w > targetW * 1.0 && need <= 0.03) { const k = targetW / T.w; return { items: [LG.L(_shift(T.cm, 0, 0, k), 'i', { op: 0.78 })], w: T.w * k, capH: T.capH * k }; } }
  return { items: [LG.L(T.cm, 'i', { op: 0.78 })], w: T.w, capH: T.capH };
};

/* mark: dibangun dari spec */
LG.mark = (sp, br) => {
  const m = sp.m, r = LG.rng(m.seed); let out;
  if (m.fam === 'mono') out = LG.M.mono(r, { st: m.st, o: m.o, sp, br }); else if (m.fam === 'icon') out = LG.M.icon(r, { st: m.st, icon: m.icon }); else out = LG.M[m.fam](r, Object.assign({ st: m.st }, m.o || {}));
  return { items: LG.fit(out.items, 100, { pad: 0 }), tag: out.tag, kinds: out.kinds };
};
/* monogram: wadah + huruf (evenodd -> lubang sejati) */
LG.M.mono = (r, o) => {
  const sp = o.sp, br = o.br, f = LG.fsync(sp.f[0], Math.max(sp.f[1], 600)) || LG.fsync(sp.f[0], sp.f[1]); if (!f) throw new Error('font mono');
  const ltr = (o.o && o.o.letters) || LG.initials(br.name), type = (o.o && o.o.cont) || 'circle', mode = (o.o && o.o.mode) || 'ko';
  const T = LG.text(f, ltr, 100, { track: ltr.length > 1 ? -0.02 : 0 }), b = _bb(T.cm), lw = b[2] - b[0], lh = b[3] - b[1], k = (type === 'none' ? 1 : (ltr.length > 1 ? 0.56 : 0.5)) * 100 / Math.max(lw, lh * 1.25, 1);
  const letter = LG.tr(T.cm, LG.mm(LG.mT(50, 50), LG.mm(LG.mS(k), LG.mT(-(b[0] + b[2]) / 2, -(b[1] + b[3]) / 2))));
  const st = o.st; let cont;
  if (type === 'circle') cont = LG.g.circ(50, 50, 48); else if (type === 'square') cont = LG.g.rect(4, 4, 92, 92, 6 + st.rad * 14); else if (type === 'squircle') cont = LG.g.rect(2, 2, 96, 96, 28);
  else if (type === 'hex') { const p = []; for (let i = 0; i < 6; i++) { const a = (i * 60 - 30) * Math.PI / 180; p.push([50 + 48 * Math.cos(a), 50 + 48 * Math.sin(a)]); } cont = LG.g.poly(p, 4 + st.rad * 8); }
  else if (type === 'shield') cont = [['M', 50, 4], ['L', 90, 16], ['L', 90, 50], ['C', 90, 74, 70, 88, 50, 97], ['C', 30, 88, 10, 74, 10, 50], ['L', 10, 16], ['Z']];
  if (type === 'none') return { items: [LG.L(letter, 'p'), LG.L(LG.g.circ(50 + lw * k / 2 + 6, 50 + lh * k / 2, 4.5), 'a')], tag: 'mono-none' };
  if (mode === 'ko') return { items: [LG.L(cont.concat(letter), 'p', { rule: 'evenodd' })], tag: 'mono-ko-' + type };
  if (mode === 'duo') return { items: [LG.L(cont, 'p'), LG.L(letter, 'a')], tag: 'mono-duo-' + type };
  return { items: [LG.S(cont, 'p', 6), LG.L(letter, 'p')], tag: 'mono-ring-' + type };
};

/* ===== lockup: kind h (horizontal) v (vertikal) w (hanya wordmark) m (hanya mark) ===== */
LG.lock = (sp, br, kind) => {
  kind = kind || sp.lay || 'h'; const col = sp.pal, parts = [];
  const mk = LG.mark(sp, br), W = LG.word(sp, br.name), cap = W.capH, tg = (br.tagline && sp.tg !== false) ? LG.tagline(sp, br.tagline, W.bb[2] - W.bb[0], cap) : null;
  const addItems = (items, m) => parts.push({ m, items });
  if (kind === 'm') { addItems(mk.items, LG.I.slice()); }
  else if (kind === 'w') { addItems(W.items, LG.I.slice()); if (tg) addItems(tg.items, LG.mT(0, W.desc * 0.35 + cap * 0.55 + tg.capH)); }
  else if (kind === 'v') {
    const M = cap * (sp.kv || 3.1), gap = cap * 0.62, wx = (W.bb[0] + W.bb[2]) / 2, y0 = M + gap + cap;
    addItems(mk.items, LG.mm(LG.mT(-M / 2, 0), LG.mS(M / 100))); addItems(W.items, LG.mT(-wx, y0));
    if (tg) addItems(tg.items, LG.mT(-(tg.w) / 2, y0 + cap * 0.55 + tg.capH));
  } else {
    const blockH = cap + (tg ? cap * 0.5 + tg.capH : 0), M = Math.max(cap * (sp.k || 1.9), blockH * 1.12), gap = M * (sp.gp || 0.34), bx = W.bb[0], cy = M / 2;
    const top = cy - blockH / 2, base = top + cap; addItems(mk.items, LG.mS(M / 100)); addItems(W.items, LG.mT(M + gap - bx, base));
    if (tg) addItems(tg.items, LG.mT(M + gap - bx, base + cap * 0.5 + tg.capH));
  }
  const sc = { W: 0, H: 0, parts, col, meta: { kind, name: br.name } }, b = LG.sceneBounds(sc), pad = Math.max(8, (b[3] - b[1]) * 0.08);
  const dx = pad - b[0], dy = pad - b[1]; sc.parts = parts.map(p => ({ m: LG.mm(LG.mT(dx, dy), p.m), items: p.items })); sc.W = b[2] - b[0] + 2 * pad; sc.H = b[3] - b[1] + 2 * pad;
  return sc;
};
/* emblem / lencana: cincin + teks melengkung + mark */
LG.emblem = (sp, br) => {
  const f = LG.fsync(sp.f[0], Math.max(sp.f[1], 600)) || LG.fsync(sp.f[0], sp.f[1]), mk = LG.mark(sp, br), col = sp.pal, R = 100, items = [];
  items.push(LG.S(LG.g.circ(R, R, R - 4), 'p', 5)); items.push(LG.S(LG.g.circ(R, R, R - 15), 'p', 1.6));
  const top = LG.caseFix(LG.words(br.name), 'upper'), rt = R - 36; let sz = 22; { const sp0 = LG.text(f, top, sz, { track: 0.12 }).w / rt * 57.2958; if (sp0 > 200) sz = sz * 200 / sp0; }
  const T = LG.arcText(f, top, sz, R, R, rt, -90, { track: 0.12 }); items.push(LG.L(T.cm, 'i'));
  const bot = br.tagline ? String(br.tagline).toUpperCase() : (br.industry ? String(br.industry).toUpperCase() : ''); const f2 = LG.fsync(sp.f[2], sp.f[3]) || f;
  if (bot) { let bt = bot.slice(0, 32).trim(), bs = 12; const rb = R - 31; for (let g = 0; g < 10; g++) { const sp1 = LG.text(f2, bt, bs, { track: 0.2 }).w / rb * 57.2958; if (sp1 <= 150) break; if (bs > 8.5) bs = Math.max(8.5, bs * 150 / sp1); else bt = bt.slice(0, Math.max(6, bt.length - 3)).trim(); } const B = LG.arcText(f2, bt, bs, R, R, rb, 90, { track: 0.2, bottom: true }); items.push(LG.L(B.cm, 'i', { op: 0.8 })); }
  const ms = 76; const parts = [{ m: LG.I, items }, { m: LG.mm(LG.mT(R - ms / 2, R - ms / 2), LG.mS(ms / 100)), items: mk.items }];
  return { W: 2 * R, H: 2 * R, parts, col, meta: { kind: 'e' } };
};
/* ikon aplikasi: rounded-square + mark putih */
LG.appIcon = (sp, br, o) => {
  o = o || {}; const col = sp.pal, bg = o.bg || col.p, mk = LG.mark(sp, br), S = 200;
  const light = LG.on(bg, '#ffffff', '#101216'), map = c => c === 'p' ? light : c === 's' ? LG.mix(bg, light, 0.7) : c === 'a' ? (LG.contrast(col.a, bg) >= 2.2 ? col.a : light) : (c === 'i' ? light : c);
  const parts = [{ m: LG.I, items: [LG.L(LG.g.rect(0, 0, S, S, o.sq ? 0 : S * 0.225), bg)] }, { m: LG.mm(LG.mT(S * 0.2, S * 0.2), LG.mS(S * 0.6 / 100)), items: LG.recolor(mk.items, map) }];
  return { W: S, H: S, parts, col, meta: { kind: 'a' } };
};
/* font yang dibutuhkan spec */
LG.need = sp => { const a = [[sp.f[0], sp.f[1]], [sp.f[2], sp.f[3]]]; if (sp.f[4]) a.push([sp.f[0], sp.f[4]]); if (sp.m && sp.m.fam === 'mono') a.push([sp.f[0], Math.max(sp.f[1], 600)]); return a; };
/* tambahan untuk papan/mockup: tebal 700 (opsional) */
LG.need2 = sp => LG.need(sp).concat([[sp.f[0], Math.max(sp.f[1], 700)], [sp.f[2], 700], [sp.f[2], 500]]);
