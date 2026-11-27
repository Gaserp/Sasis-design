/* ================= Generator konsep: palet, tipografi, skor, pilih ================= */
/* industri -> ikon, warna (hue OKLCH), keluarga mark yang cocok */
LG.IND = {
  logistik: { n: 'Logistik & Gudang', icons: ['parcel', 'truck', 'pin', 'compass'], hues: [255, 52, 200], fam: { cube: 5, flow: 4, chev: 3, bars: 2, grid: 3, ring: 1, icon: 3, mono: 2 }, mood: 'modern trustworthy industrial' },
  tech: { n: 'Teknologi & Software', icons: ['bolt', 'cloud', 'wifi', 'gear', 'chat'], hues: [265, 215, 300], fam: { flow: 4, radial: 3, grid: 4, ring: 4, bars: 2, cube: 2, mono: 3, icon: 2 }, mood: 'modern tech minimal' },
  kuliner: { n: 'Makanan & Minuman', icons: ['cup', 'flame', 'sprout', 'heart'], hues: [35, 70, 140, 20], fam: { radial: 4, ring: 3, icon: 5, mono: 3, grid: 2, flow: 1 }, mood: 'friendly playful organic' },
  fashion: { n: 'Fashion & Kecantikan', icons: ['heart', 'star', 'bag', 'drop'], hues: [350, 20, 80, 300], fam: { mono: 5, ring: 3, radial: 4, icon: 2, grid: 2 }, mood: 'elegant luxury minimal' },
  kesehatan: { n: 'Kesehatan & Medis', icons: ['cross', 'heart', 'drop', 'shield', 'sprout'], hues: [190, 160, 235], fam: { icon: 5, radial: 3, ring: 3, grid: 2, flow: 2, mono: 2 }, mood: 'trustworthy friendly minimal' },
  pendidikan: { n: 'Pendidikan & Kursus', icons: ['book', 'bulb', 'star', 'compass'], hues: [250, 45, 150], fam: { icon: 4, grid: 3, radial: 3, chev: 2, bars: 3, mono: 2 }, mood: 'friendly modern playful' },
  keuangan: { n: 'Keuangan & Konsultan', icons: ['shield', 'compass', 'star'], hues: [255, 155, 85], fam: { bars: 4, chev: 4, mono: 4, grid: 3, ring: 2, cube: 2, flow: 2 }, mood: 'trustworthy classic modern' },
  konstruksi: { n: 'Konstruksi & Properti', icons: ['home', 'gear', 'compass'], hues: [55, 95, 250], fam: { cube: 5, grid: 4, chev: 3, bars: 3, icon: 2, mono: 2 }, mood: 'bold industrial trustworthy' },
  retail: { n: 'Retail & E-commerce', icons: ['bag', 'cart', 'star', 'heart', 'parcel'], hues: [15, 330, 270, 45], fam: { icon: 4, radial: 3, grid: 3, ring: 2, flow: 2, mono: 3 }, mood: 'friendly modern playful' },
  travel: { n: 'Travel & Hospitality', icons: ['compass', 'pin', 'star', 'wifi'], hues: [215, 40, 175], fam: { ring: 4, radial: 4, flow: 3, icon: 3, mono: 2 }, mood: 'friendly elegant modern' },
  kreatif: { n: 'Agensi & Kreatif', icons: ['star', 'bulb', 'camera'], hues: [300, 20, 265, 175], fam: { grid: 5, radial: 4, flow: 3, ring: 3, mono: 3, cube: 1 }, mood: 'creative bold modern' },
  lingkungan: { n: 'Lingkungan & Energi', icons: ['sprout', 'drop', 'bolt', 'flame'], hues: [145, 115, 85, 200], fam: { radial: 4, icon: 5, ring: 3, flow: 3, grid: 1 }, mood: 'organic friendly minimal' },
  otomotif: { n: 'Otomotif & Transportasi', icons: ['gear', 'truck', 'bolt'], hues: [25, 255, 90], fam: { chev: 5, bars: 4, flow: 3, ring: 3, mono: 3, cube: 1 }, mood: 'bold industrial modern' },
  komunitas: { n: 'Komunitas & Sosial', icons: ['heart', 'paw', 'chat', 'sprout'], hues: [30, 180, 340, 120], fam: { radial: 4, ring: 3, icon: 4, grid: 3, mono: 2 }, mood: 'friendly playful organic' },
  umum: { n: 'Umum / Lainnya', icons: LG.ICON_NAMES, hues: [255, 160, 25, 310, 195], fam: { grid: 3, radial: 3, flow: 3, ring: 3, chev: 2, cube: 2, bars: 2, icon: 3, mono: 3 }, mood: 'modern minimal friendly' }
};
LG.MOODS = { modern: 'Modern', minimal: 'Minimalis', playful: 'Ceria', bold: 'Tegas', elegant: 'Elegan', classic: 'Klasik', tech: 'Teknologi', organic: 'Alami', luxury: 'Mewah', friendly: 'Ramah', trustworthy: 'Tepercaya', industrial: 'Industrial', creative: 'Kreatif' };

/* palet siap pakai (untuk menyempurnakan) */
LG.PALS = [
  { n: 'Samudra', p: '#1d4ed8', s: '#0ea5e9', a: '#f59e0b', i: '#0f172a', bg: '#f5f8ff' }, { n: 'Hutan', p: '#166534', s: '#65a30d', a: '#f59e0b', i: '#14231a', bg: '#f4f8f2' },
  { n: 'Senja', p: '#c2410c', s: '#f59e0b', a: '#7c2d12', i: '#2a1308', bg: '#fff8f0' }, { n: 'Anggur', p: '#6d28d9', s: '#c026d3', a: '#f59e0b', i: '#1e1033', bg: '#f8f4ff' },
  { n: 'Karbon', p: '#18181b', s: '#52525b', a: '#ef4444', i: '#09090b', bg: '#f4f4f5' }, { n: 'Mint', p: '#0f766e', s: '#2dd4bf', a: '#fb923c', i: '#0b2b28', bg: '#f0fdfa' },
  { n: 'Mawar', p: '#be185d', s: '#fb7185', a: '#f59e0b', i: '#3b0a24', bg: '#fff5f8' }, { n: 'Emas Navy', p: '#0b2545', s: '#c9a227', a: '#8da9c4', i: '#061424', bg: '#f7f5ee' },
  { n: 'Kopi', p: '#6f4e37', s: '#d4a373', a: '#bc6c25', i: '#2a1c12', bg: '#fbf6ef' }, { n: 'Neon', p: '#4f46e5', s: '#22d3ee', a: '#f472b6', i: '#0b0b1a', bg: '#f5f6ff' },
  { n: 'Cabai', p: '#dc2626', s: '#f97316', a: '#111827', i: '#1a0a0a', bg: '#fff6f4' }, { n: 'Langit', p: '#0284c7', s: '#38bdf8', a: '#fbbf24', i: '#082f49', bg: '#f1f9ff' },
  { n: 'Zaitun', p: '#4d5d2a', s: '#a3b18a', a: '#e07a5f', i: '#1e2412', bg: '#f6f7f0' }, { n: 'Lavender', p: '#7c6bd6', s: '#c4b5fd', a: '#fda4af', i: '#231a45', bg: '#f8f6ff' },
  { n: 'Tembaga', p: '#9a3412', s: '#fb923c', a: '#0f766e', i: '#2b1208', bg: '#fff7ed' }, { n: 'Grafit Biru', p: '#334155', s: '#64748b', a: '#38bdf8', i: '#0f172a', bg: '#f1f5f9' }
];
/* palet dari hue + skema (OKLCH) */
LG.palFrom = (r, hue, mood, scheme) => {
  mood = mood || ''; const m = k => mood.indexOf(k) >= 0, bold = m('bold') || m('playful'), soft = m('elegant') || m('luxury') || m('classic');
  scheme = scheme || r.wpick(['ana', 'mono', 'split', 'comp', 'tri'], [4, 3, 2, 1.4, 0.6]);
  const L = soft ? r.range(0.36, 0.5) : r.range(0.46, 0.58), C = soft ? r.range(0.07, 0.12) : bold ? r.range(0.17, 0.24) : r.range(0.12, 0.2), p = LG.fromLch(L, C, hue);
  const hs = { ana: hue + r.pick([-35, 35]), comp: hue + 180, split: hue + r.pick([150, 210]), tri: hue + r.pick([120, 240]), mono: hue }[scheme], ls = scheme === 'mono' ? L + 0.22 : L + r.range(0.08, 0.2);
  const s = LG.fromLch(Math.min(0.85, ls), scheme === 'mono' ? C * 0.7 : Math.min(0.2, C * r.range(0.9, 1.15)), hs);
  const ah = r.pick([55, 70, 85, 35, 160, 200, 345].filter(h => Math.abs(((h - hue + 540) % 360) - 180) < 150 || true)), a = LG.fromLch(r.range(0.72, 0.82), r.range(0.12, 0.18), scheme === 'mono' ? ah : (Math.abs(((ah - hs + 540) % 360) - 180) < 40 ? ah + 60 : ah));
  return { p, s, a, i: LG.fromLch(0.2, 0.03, hue), bg: LG.fromLch(0.975, 0.008, hue) };
};

/* font: pilih pasangan sesuai mood */
const _fpool = (r, mood, cats, n) => { const moods = mood.split(' '), ids = Object.keys(LGF).filter(id => cats.includes(LGF[id][1])); const sc = ids.map(id => 1 + moods.reduce((s, m) => s + (LGF[id][3].indexOf(m) >= 0 ? 2.5 : 0), 0) + r() * 0.8); const idx = ids.map((_, i) => i).sort((a, b) => sc[b] - sc[a]); return idx.slice(0, n).map(i => ids[i]); };
LG.fontPool = (r, mood, n) => {
  const m = mood || '', soft = /elegant|luxury|classic/.test(m), playful = /playful|friendly/.test(m), bold = /bold|industrial/.test(m), tech = /tech/.test(m);
  const cats = soft ? ['ser', 'dsp', 'geo', 'gro'] : playful ? ['rnd', 'geo', 'dsp', 'gro', 'scr'] : bold ? ['gro', 'cnd', 'geo', 'dsp', 'slb'] : tech ? ['geo', 'gro', 'mono', 'dsp'] : ['geo', 'gro', 'dsp', 'rnd', 'ser'];
  return { heads: _fpool(r, m, cats, n || 9), bodies: ['inter', 'dm-sans', 'work-sans', 'manrope', 'ibm-plex-sans', 'mulish', 'albert-sans', 'figtree', 'lexend', 'plus-jakarta-sans'].filter(x => LGF[x]) };
};
const _w = (id, w) => LG.nearW(id, w);
LG.spec = (r, br, ind, fonts, i, seedBase) => {
  const mood = (br.mood && br.mood.length ? br.mood.join(' ') : '') + ' ' + ind.mood, bold = /bold|industrial/.test(mood), soft = /elegant|luxury|classic/.test(mood), playful = /playful/.test(mood), minimal = /minimal/.test(mood);
  const fam = r.wpick(Object.keys(ind.fam), Object.values(ind.fam));
  const st = { rad: soft ? r.pick([0, 0.08, 0.15]) : playful ? r.pick([0.35, 0.5, 0.5]) : bold ? r.pick([0, 0.08, 0.15, 0.25]) : r.pick([0.15, 0.25, 0.35, 0.5]), gap: soft ? r.pick([0.04, 0.06]) : r.pick([0.05, 0.07, 0.1]), sw: bold ? r.pick([12, 14]) : minimal ? r.pick([8, 9, 10]) : r.pick([10, 11, 12]) };
  const mseed = (seedBase * 131 + i * 977 + 13) >>> 0, m = { fam, seed: mseed, st, o: {} };
  if (fam === 'icon') m.icon = r.pick(br.industry === 'umum' || !LG.IND[br.industry] ? LG.ICON_NAMES : ind.icons);
  if (fam === 'mono') m.o = { cont: r.pick(['circle', 'square', 'squircle', 'hex', 'shield', 'none', 'circle', 'squircle']), mode: r.pick(['ko', 'ko', 'duo', 'ring']), letters: LG.initials(br.name) };
  const hue = r.pick(ind.hues) + r.range(-14, 14);
  const pal = br.pal && r.chance(0.0) ? br.pal : LG.palFrom(r, ((hue % 360) + 360) % 360, mood);
  const head = r.pick(fonts.heads), body = r.pick(fonts.bodies), cat = LGF[head][1];
  const hw = cat === 'scr' ? _w(head, 400) : cat === 'ser' || cat === 'dsp' ? _w(head, r.pick([500, 600, 700])) : cat === 'cnd' ? _w(head, 500) : _w(head, r.pick(bold ? [700, 800] : minimal ? [500, 600] : [600, 700, 800]));
  const cs = cat === 'scr' ? 'asis' : soft || cat === 'cnd' ? r.pick(['upper', 'upper', 'title']) : bold ? r.pick(['upper', 'title']) : r.pick(['lower', 'title', 'title', 'upper']);
  const tr = cat === 'scr' ? 0 : cs === 'upper' ? r.range(0.06, soft ? 0.24 : 0.14) : r.range(-0.015, 0.03);
  const words = LG.words(br.name).split(' ').length;
  const wc = r.wpick(['ink', 'prim', 'duo'], [3, 3, words > 1 ? 3 : 0]);
  const nl = LG.words(br.name).length, lay = r.wpick(['h', 'v'], nl > 12 ? [1, 3] : nl > 8 ? [2, 2] : [3, 1.5]);
  return { id: 'c' + i, seed: mseed, m, pal, f: [head, hw, body, _w(body, r.pick([400, 500])), wc === 'duo' ? _w(head, Math.max(300, hw - 300)) : 0], cs, tr, wc, dot: cat !== 'scr' && cs !== 'upper' && r.chance(0.22), lay, k: r.range(2.3, 3.0), kv: r.range(2.8, 3.6), gp: r.range(0.26, 0.4), tg: true, tu: true };
};

/* ===== rasterizer kecil (untuk skor & deduplikasi) ===== */
LG.rast = (items, N) => {
  N = N || 48; const out = new Uint8Array(N * N), k = N / 100;
  for (const L of items) {
    const subs = LG.flat(L.cm, 0.5);
    if (L.t === 's') {
      const hw = (L.sw || 4) / 2, segs = []; for (const s of subs) { for (let i = 0; i < s.length - 1; i++) segs.push([s[i][0], s[i][1], s[i + 1][0], s[i + 1][1]]); if (s.closed && s.length > 2) segs.push([s[s.length - 1][0], s[s.length - 1][1], s[0][0], s[0][1]]); }
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (out[y * N + x]) continue; const px = (x + 0.5) / k, py = (y + 0.5) / k; for (const g of segs) { const dx = g[2] - g[0], dy = g[3] - g[1], l2 = dx * dx + dy * dy || 1e-9, t = Math.max(0, Math.min(1, ((px - g[0]) * dx + (py - g[1]) * dy) / l2)), qx = g[0] + t * dx - px, qy = g[1] + t * dy - py; if (qx * qx + qy * qy <= hw * hw) { out[y * N + x] = 1; break; } } }
    } else {
      const eo = L.rule === 'evenodd';
      for (let y = 0; y < N; y++) { const py = (y + 0.5) / k; for (let x = 0; x < N; x++) { if (out[y * N + x]) continue; const px = (x + 0.5) / k; let w = 0, c = 0; for (const s of subs) { const n = s.length; for (let i = 0; i < n; i++) { const a = s[i], b = s[(i + 1) % n]; if ((a[1] <= py) !== (b[1] <= py)) { const t = (py - a[1]) / (b[1] - a[1]), xx = a[0] + t * (b[0] - a[0]); if (xx > px) { c++; w += b[1] > a[1] ? 1 : -1; } } } } if (eo ? (c & 1) : w !== 0) out[y * N + x] = 1; } }
    }
  }
  return out;
};
LG.rstat = (m, N) => {
  let n = 0, sx = 0, sy = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (m[y * N + x]) { n++; sx += x; sy += y; }
  const seen = new Uint8Array(N * N); let comp = 0, small = 0;
  for (let i = 0; i < N * N; i++) if (m[i] && !seen[i]) { comp++; let q = [i], c = 0; seen[i] = 1; while (q.length) { const v = q.pop(); c++; const x = v % N, y = (v / N) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < N && Y < N && m[Y * N + X] && !seen[Y * N + X]) { seen[Y * N + X] = 1; q.push(Y * N + X); } } } if (c < N * N * 0.004) small++; }
  return { fill: n / (N * N), cx: n ? sx / n / N - 0.5 : 0, cy: n ? sy / n / N - 0.5 : 0, comp, small };
};
LG.sig = (m, N) => { const G = 16, s = N / G, o = []; for (let gy = 0; gy < G; gy++) for (let gx = 0; gx < G; gx++) { let c = 0; for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) c += m[(gy * s + y) * N + gx * s + x]; o.push(c > s * s * 0.5 ? 1 : 0); } return o; };
LG.ham = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++; return d / a.length; };

/* skor kualitas konsep (0..100) */
LG.score = (sp, br) => {
  let mk; try { mk = LG.mark(sp, br); } catch (e) { return null; }
  const N = 48, m = LG.rast(mk.items, N), s = LG.rstat(m, N); let sc = 100;
  if (s.fill < 0.22) sc -= (0.22 - s.fill) * 260; if (s.fill > 0.82) sc -= (s.fill - 0.82) * 220;
  sc -= Math.min(30, (Math.hypot(s.cx, s.cy)) * 260); if (s.comp > 5) sc -= (s.comp - 5) * 7; sc -= s.small * 8;
  if (sp.m.fam === 'grid' && mk.kinds && mk.kinds.every(k => k === 'sq' || k === 'ci')) sc -= 40;
  if (sp.m.fam === 'flow' && /orbit/.test(mk.tag)) sc -= 10;
  const ctP = LG.contrast(sp.pal.p, '#ffffff'); if (ctP < 3) sc -= (3 - ctP) * 10;
  return { score: sc, stat: s, sig: LG.sig(m, N), items: mk.items, tag: mk.tag };
};

/* pilih n konsep terbaik dari kumpulan kandidat; memuat font yg dibutuhkan lebih dulu */
LG.gen = async (br, seed, n, opt) => {
  n = n || 12; opt = opt || {}; seed = seed >>> 0; const ind = LG.IND[br.industry] || LG.IND.umum, r = LG.rng(seed ^ LG.hash(LG.words(br.name) + '|' + br.industry));
  const mood = (br.mood && br.mood.length ? br.mood.join(' ') : '') + ' ' + ind.mood, fonts = LG.fontPool(r, mood, 9);
  fonts.heads = fonts.heads.filter(h => !(opt.avoidFonts || []).includes(h)); const bodies = r.shuffle(fonts.bodies).slice(0, 4); fonts.bodies = bodies;
  const want = n * 6, specs = []; for (let i = 0; i < want; i++) specs.push(LG.spec(r, br, ind, fonts, i, seed));
  const need = []; fonts.heads.forEach(h => { const ws = new Set(specs.filter(s => s.f[0] === h).flatMap(s => [s.f[1], s.f[4], s.m.fam === 'mono' ? Math.max(s.f[1], 600) : 0].filter(Boolean))); ws.forEach(w => need.push([h, w])); }); bodies.forEach(b => need.push([b, 400], [b, 500]));
  await Promise.all(need.map(x => LG.load(x[0], x[1]).catch(() => null)));
  const ok = specs.filter(sp => LG.need(sp).every(x => LG.fsync(x[0], x[1])));
  const scored = []; for (const sp of ok) { const s = LG.score(sp, br); if (!s) continue; if (sp.m.fam === 'mono' && !(br.name)) continue; scored.push({ sp, s }); }
  scored.sort((a, b) => b.s.score - a.s.score);
  const famCap = Math.max(2, Math.ceil(n / Math.max(2, Object.keys(ind.fam).length) * 1.7)), cnt = {}, pick = [];
  const tryAdd = (c, strict) => { const fam = c.sp.m.fam; if (c.s.score < 55) return false; if (strict && (cnt[fam] || 0) >= famCap) return false; for (const p of pick) if (LG.ham(p.s.sig, c.s.sig) < 0.1) return false; if (pick.some(p => p.sp.f[0] === c.sp.f[0] && p.sp.m.fam === fam && Math.abs(p.sp.pal.p.length) && LG.contrast(p.sp.pal.p, c.sp.pal.p) < 1.25)) return false; pick.push(c); cnt[fam] = (cnt[fam] || 0) + 1; return true; };
  for (const c of scored) { if (pick.length >= n) break; tryAdd(c, true); }
  if (pick.length < n) for (const c of scored) { if (pick.length >= n) break; if (!pick.includes(c)) tryAdd(c, false); }
  return pick.map((c, i) => Object.assign(c.sp, { id: 'c' + i + '_' + seed, q: Math.round(c.s.score) }));
};
/* variasi dari satu konsep (mirip ini) */
LG.similar = async (sp, br, seed, n) => {
  n = n || 8; const r = LG.rng(seed ^ sp.seed), ind = LG.IND[br.industry] || LG.IND.umum, out = [], pool = LG.fontPool(r, (br.mood || []).join(' ') + ' ' + ind.mood, 8);
  const heads = r.shuffle(pool.heads).slice(0, 4), bodies = r.shuffle(pool.bodies).slice(0, 3), V = [];
  for (let i = 0; i < n * 3; i++) {
    const v = JSON.parse(JSON.stringify(sp)); v.seed = (sp.seed * 31 + i * 101 + seed) >>> 0; v.id = 's' + i + '_' + seed;
    const kind = i % 4;
    if (kind === 0 || r.chance(0.35)) { v.m.seed = (sp.m.seed + 7919 * (i + 1) + seed) >>> 0; }
    if (kind === 1 || r.chance(0.3)) { const hue = LG.lch(sp.pal.p)[2]; v.pal = LG.palFrom(r, (hue + r.range(-40, 40) + 360) % 360, (br.mood || []).join(' ') + ' ' + ind.mood); }
    if (kind === 2 || r.chance(0.3)) { v.f[0] = r.pick(heads); v.f[1] = LG.nearW(v.f[0], r.pick([500, 600, 700, 800])); v.f[2] = r.pick(bodies); v.f[3] = LG.nearW(v.f[2], 400); v.f[4] = v.wc === 'duo' ? LG.nearW(v.f[0], Math.max(300, v.f[1] - 300)) : 0; v.cs = r.pick(['upper', 'lower', 'title']); v.tr = v.cs === 'upper' ? r.range(0.06, 0.2) : r.range(-0.01, 0.03); }
    if (kind === 3) { v.m.st = Object.assign({}, v.m.st, { rad: r.pick([0, 0.15, 0.35, 0.5]), gap: r.pick([0.05, 0.07, 0.1]) }); v.lay = r.pick(['h', 'v']); v.wc = r.pick(['ink', 'prim', 'duo']); }
    V.push(v);
  }
  const need = []; V.forEach(v => LG.need(v).forEach(x => need.push(x))); await Promise.all(need.map(x => LG.load(x[0], x[1]).catch(() => null)));
  const scored = V.filter(v => LG.need(v).every(x => LG.fsync(x[0], x[1]))).map(v => ({ sp: v, s: LG.score(v, br) })).filter(c => c.s).sort((a, b) => b.s.score - a.s.score), pick = [];
  for (const c of scored) { if (pick.length >= n) break; if (c.s.score < 50) continue; if (pick.some(p => LG.ham(p.s.sig, c.s.sig) < 0.04 && p.sp.f[0] === c.sp.f[0] && p.sp.cs === c.sp.cs && p.sp.pal.p === c.sp.pal.p)) continue; pick.push(c); }
  return pick.map(c => Object.assign(c.sp, { q: Math.round(c.s.score) }));
};
