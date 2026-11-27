/* ================= Studio Logo: model data, sanitasi, konsep, aset ================= */
const U = LG.U = { root: null, A: null, view: 'h', bgm: 'light', filt: 'all', viewer: null, thumbs: {}, thumbKey: '', shots: {}, board: null, busy: '', busyP: -1, err: '', fresh: {}, cache: {}, ro: false, gen: 0 };
LG.host = { commit() { }, title() { } };                           // diganti oleh penyambung aplikasi
const _S = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').slice(0, n);
const _N = (v, a, b, d) => { v = +v; return isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };
const _HX = (c, d) => /^#[0-9a-f]{6}$/i.test(c) ? String(c).toLowerCase() : d;
LG.STEPS = [['brief', 'Brief'], ['concepts', 'Konsep'], ['refine', 'Sempurnakan'], ['kit', 'Brand Kit'], ['mockup', 'Mockup 3D'], ['export', 'Ekspor']];
LG.EXAMPLES = [['Sasis Fulfillment', 'Gudang & pengiriman tepat waktu', 'logistik', ['modern', 'trustworthy']], ['Kopi Senja', 'Seduh sore, tenang hati', 'kuliner', ['friendly', 'organic']], ['Lunaris Studio', 'Desain yang bercerita', 'kreatif', ['creative', 'bold']], ['Arunika Clinic', 'Perawatan yang tulus', 'kesehatan', ['trustworthy', 'minimal']]];
LG.lgDefault = () => ({ v: 1, step: 'brief', br: { name: '', tagline: '', industry: 'umum', mood: ['modern'] }, seed: (Math.random() * 4294967295) >>> 0, cons: [], fav: [], sel: null, selFrom: '', mk: { scene: 'cards', vars: {} }, ex: { logo: 1, icon: 1, social: 1, board: 1, guide: 1, mockup: 0 } });
const FAMS = ['grid', 'radial', 'flow', 'chev', 'cube', 'bars', 'ring', 'icon', 'mono'], CASES = ['upper', 'lower', 'title', 'asis'], WCS = ['ink', 'prim', 'duo'];
LG.specSan = sp => {
  if (!sp || typeof sp !== 'object') return null; const m = sp.m, p = sp.pal, f = sp.f;
  if (!m || typeof m !== 'object' || !p || !Array.isArray(f) || !FAMS.includes(m.fam) || !LGF[f[0]] || !LGF[f[2]]) return null;
  const st = m.st || {}, o = m.o || {};
  const out = {
    id: _S(sp.id, 40) || 'c', seed: _N(sp.seed, 0, 4294967295, 1) >>> 0,
    m: { fam: m.fam, seed: _N(m.seed, 0, 4294967295, 1) >>> 0, st: { rad: _N(st.rad, 0, 0.6, 0.2), gap: _N(st.gap, 0, 0.3, 0.06), sw: _N(st.sw, 4, 20, 10) }, o: {} },
    pal: { p: _HX(p.p, '#2563eb'), s: _HX(p.s, '#0ea5e9'), a: _HX(p.a, '#f59e0b'), i: _HX(p.i, '#0f172a'), bg: _HX(p.bg, '#f8fafc') },
    f: [f[0], LG.nearW(f[0], _N(f[1], 100, 900, 600)), f[2], LG.nearW(f[2], _N(f[3], 100, 900, 400)), f[4] ? LG.nearW(f[0], _N(f[4], 100, 900, 400)) : 0],
    cs: CASES.includes(sp.cs) ? sp.cs : 'title', tr: _N(sp.tr, -0.05, 0.5, 0), wc: WCS.includes(sp.wc) ? sp.wc : 'ink', dot: !!sp.dot, lay: sp.lay === 'v' ? 'v' : 'h',
    k: _N(sp.k, 1.2, 4, 2.6), kv: _N(sp.kv, 1.5, 5, 3.2), gp: _N(sp.gp, 0.1, 0.7, 0.33), tg: sp.tg !== false, tu: sp.tu !== false, q: Math.round(_N(sp.q, 0, 100, 0))
  };
  if (m.fam === 'icon') out.m.icon = LG.ICONS[m.icon] ? m.icon : LG.ICON_NAMES[0];
  if (m.fam === 'mono') out.m.o = { cont: ['circle', 'square', 'squircle', 'hex', 'shield', 'none'].includes(o.cont) ? o.cont : 'circle', mode: ['ko', 'duo', 'ring'].includes(o.mode) ? o.mode : 'ko', letters: _S(o.letters, 3) };
  return out;
};
LG.lgSan = o => {
  const d0 = LG.lgDefault(); if (!o || typeof o !== 'object') return d0; const b = o.br || {};
  const mood = (Array.isArray(b.mood) ? b.mood : []).filter(x => LG.MOODS[x]).slice(0, 3);
  const cons = (Array.isArray(o.cons) ? o.cons : []).slice(0, 30).map(LG.specSan).filter(Boolean), ids = new Set(cons.map(c => c.id));
  const sc = (G3.SCENES.find(x => x.id === (o.mk && o.mk.scene)) || G3.SCENES[0]).id, vars = {};
  G3.SCENES.forEach(def => { const v = o.mk && o.mk.vars && o.mk.vars[def.id]; if (v && typeof v === 'object') { const r = {}; (def.vars || []).forEach(x => { if (x.opts.some(q => q[0] === v[x.k])) r[x.k] = v[x.k]; }); if (Object.keys(r).length) vars[def.id] = r; } });
  const ex = o.ex || {}; return {
    v: 1, step: LG.STEPS.some(s => s[0] === o.step) ? o.step : 'brief', br: { name: _S(b.name, 40).trim(), tagline: _S(b.tagline, 70).trim(), industry: LG.IND[b.industry] ? b.industry : 'umum', mood: mood.length ? mood : ['modern'] },
    seed: _N(o.seed, 0, 4294967295, d0.seed) >>> 0, cons, fav: (Array.isArray(o.fav) ? o.fav : []).map(x => _S(x, 40)).filter(x => ids.has(x)).slice(0, 30), sel: LG.specSan(o.sel), selFrom: _S(o.selFrom, 40), mk: { scene: sc, vars },
    ex: { logo: ex.logo === 0 ? 0 : 1, icon: ex.icon === 0 ? 0 : 1, social: ex.social === 0 ? 0 : 1, board: ex.board === 0 ? 0 : 1, guide: ex.guide === 0 ? 0 : 1, mockup: ex.mockup ? 1 : 0 }
  };
};
/* data aktif: di aplikasi = state.an.lg; di luar aplikasi (uji) = objek lokal */
LG.D = () => { if (typeof state !== 'undefined' && state && state.an) return state.an.lg || (state.an.lg = LG.lgDefault()); return LG.__d || (LG.__d = LG.lgDefault()); };
LG.BR = () => LG.D().br;
LG.commit = push => { try { LG.host.commit(!!push); } catch (e) { } };
LG.clone = o => JSON.parse(JSON.stringify(o));
LG.hasGL = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } };
LG.vsvg = (sc, o) => LG.svg(sc, o).replace(/<svg\b([^>]*)>/, (m, a) => '<svg' + a.replace(/\s(width|height)="[^"]*"/g, '') + ' preserveAspectRatio="xMidYMid meet">');
/* aset brand (lockup, simbol, ikon) untuk spec terpilih; memuat font bila perlu */
LG.prep = async (sp, br) => {
  br = br || LG.BR(); await LG.loadAll(LG.need2(sp)); const miss = LG.need(sp).filter(x => !LG.fsync(x[0], x[1]));
  if (miss.length) throw new Error('Font tidak dapat dimuat (' + miss[0][0] + '). Periksa koneksi internet lalu coba lagi.');
  return G3.assets(sp, br);
};
/* konsep: render ke svg kartu (cache per id + isi) */
LG.cardSvg = (sp, br) => { const k = sp.id + '|' + br.name + '|' + br.tagline + '|' + sp.pal.p + sp.f.join(); if (U.cache[k]) return U.cache[k]; let s = ''; try { s = LG.vsvg(LG.lock(sp, br, sp.lay), { crop: true, pad: 0, title: br.name }); } catch (e) { s = ''; } U.cache[k] = s; return s; };
LG.palDots = sp => [sp.pal.p, sp.pal.s, sp.pal.a, sp.pal.i].map(c => '<i style="background:' + c + '"></i>').join('');
LG.famName = { grid: 'Grid', radial: 'Radial', flow: 'Alur', chev: 'Chevron', cube: 'Kubus', bars: 'Batang', ring: 'Cincin', icon: 'Ikon', mono: 'Monogram' };
/* buat 12 konsep baru; favorit dipertahankan di depan */
LG.makeConcepts = async (n) => {
  const d = LG.D(), br = d.br; d.seed = ((d.seed * 1664525 + 1013904223) ^ (Date.now() & 0xffff)) >>> 0;
  const list = await LG.gen(br, d.seed, n || 12); if (!list.length) throw new Error('Tidak ada konsep yang dapat dibuat — font gagal dimuat. Periksa koneksi internet lalu coba lagi.');
  const keep = d.cons.filter(c => d.fav.includes(c.id)); U.fresh = {}; list.forEach(c => { U.fresh[c.id] = 1; });
  d.cons = keep.concat(list).slice(0, 30); return list.length;
};
LG.makeSimilar = async id => {
  const d = LG.D(), sp = d.cons.find(c => c.id === id) || d.sel; if (!sp) return 0; const seed = (Math.random() * 4294967295) >>> 0, list = await LG.similar(sp, d.br, seed, 8);
  if (!list.length) throw new Error('Variasi tidak dapat dibuat. Coba lagi.'); list.forEach((c, i) => { c.id = 's' + seed.toString(36) + i; }); U.fresh = {}; list.forEach(c => { U.fresh[c.id] = 1; });
  const keep = d.cons.filter(c => d.fav.includes(c.id) || c.id === sp.id); const rest = d.cons.filter(c => !keep.includes(c)).slice(0, Math.max(0, 28 - keep.length - list.length));
  d.cons = keep.filter(c => c.id === sp.id).concat(list, keep.filter(c => c.id !== sp.id), rest).slice(0, 30); return list.length;
};
LG.contrastTxt = sp => { const w = LG.contrast(sp.pal.p, '#ffffff'); return { ratio: w, ok: w >= 4.5 }; };
LG.fam2 = (sp, fam) => { const m = sp.m; m.fam = fam; m.o = {}; delete m.icon; const ind = LG.IND[LG.BR().industry] || LG.IND.umum; if (fam === 'icon') m.icon = ind.icons.length ? ind.icons[0] : LG.ICON_NAMES[0]; if (fam === 'mono') m.o = { cont: 'circle', mode: 'ko', letters: LG.initials(LG.BR().name) }; };
/* ringkas: nama berkas aman */
LG.fname = (br, suffix) => (LG.slug(br) + (suffix ? '-' + suffix : ''));
LG.rel = new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
