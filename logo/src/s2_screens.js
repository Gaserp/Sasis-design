/* ================= Studio Logo: layar & interaksi ================= */
const E = LG.esc, $q = (s, r) => (r || U.root).querySelector(s), $qa = (s, r) => Array.from((r || U.root).querySelectorAll(s));
const msg = (t, i) => { try { if (typeof toast === 'function') { toast(t, i || '✓'); return; } } catch (e) { } if (typeof console !== 'undefined') console.log('[logo]', t); };
const CATN = { geo: 'Geometris', gro: 'Grotesk', rnd: 'Membulat', dsp: 'Display', ser: 'Serif', slb: 'Slab', cnd: 'Condensed', mono: 'Mono', scr: 'Script' };
const fontOpts = cats => Object.keys(CATN).filter(c => !cats || cats.includes(c)).map(c => '<optgroup label="' + CATN[c] + '">' + Object.keys(LGF).filter(id => LGF[id][1] === c).map(id => '<option value="' + id + '">' + E(LGF[id][0]) + '</option>').join('') + '</optgroup>').join('');
const can = (k, d) => k === 'brief' || (k === 'concepts' ? (d.cons.length > 0 || !!d.sel) : !!d.sel);
const hexOf = sp => [sp.pal.p, sp.pal.s, sp.pal.a, sp.pal.i];
const VIEWS = [['h', 'Horizontal'], ['v', 'Vertikal'], ['m', 'Simbol'], ['w', 'Wordmark'], ['e', 'Emblem'], ['a', 'Ikon app']], BGS = [['light', 'Terang'], ['tint', 'Tint'], ['dark', 'Gelap'], ['brand', 'Warna brand']];

/* ---------- kerangka ---------- */
LG.mount = root => { U.root = root; root.addEventListener('click', onClick); root.addEventListener('input', onInput); root.addEventListener('change', onChange); root.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && (e.target.id === 'lgName' || e.target.id === 'lgTag')) { e.preventDefault(); doGen(); } }); };
const STP = () => U.ro ? LG.STEPS.filter(s => s[0] === 'kit' || s[0] === 'mockup') : LG.STEPS;
const stepper = d => { const idx = STP().findIndex(s => s[0] === d.step); return '<div class="lg-steps">' + STP().map((s, i) => '<button type="button" class="lg-st ' + (i === idx ? 'on' : i < idx ? 'done' : '') + '" data-act="go" data-v="' + s[0] + '"' + (can(s[0], d) ? '' : ' disabled') + '><i>' + (i < idx ? '✓' : i + 1) + '</i><span>' + s[1] + '</span></button>').join('') + '<span class="lg-sp"></span><span class="lg-bn">' + E(d.br.name || 'Logo baru') + '</span></div>'; };
const busyHTML = () => U.busy ? '<div class="lg-busy" id="lgBusy"><div class="lg-spin"></div><div id="lgBusyT">' + E(U.busy) + '</div><div class="lg-pg' + (U.busyP < 0 ? ' ind' : '') + '"><i style="width:' + Math.max(0, U.busyP) * 100 + '%"></i></div></div>' : '';
const setBusy = (t, p) => { U.busy = t || ''; U.busyP = p == null ? -1 : p; const r = U.root; if (!r) return; let b = $q('#lgBusy'); if (!t) { if (b) b.remove(); return; } if (!b) { r.insertAdjacentHTML('beforeend', busyHTML()); return; } $q('#lgBusyT').textContent = t; const g = $q('.lg-pg', b); g.classList.toggle('ind', U.busyP < 0); $q('i', g).style.width = Math.max(0, U.busyP) * 100 + '%'; };
LG.setBusy = setBusy;
const errBox = () => U.err ? '<div class="lg-err">' + E(U.err) + '</div>' : '';
LG.render = keep => {
  const r = U.root; if (!r) return; const d = LG.D(), b0 = $q('#lgBody'), sc = keep && b0 ? b0.scrollTop : 0; if (U.ro && d.step !== 'kit' && d.step !== 'mockup') d.step = 'kit';
  teardown(d);
  r.classList.toggle('lg-ro', !!U.ro); const S = SCREENS[d.step] || SCREENS.brief;
  r.innerHTML = stepper(d) + '<div class="lg-body" id="lgBody">' + S(d) + '</div>' + busyHTML();
  const b = $q('#lgBody'); if (b && sc) b.scrollTop = sc; const A = AFTER[d.step]; if (A) A(d);
};
const teardown = d => { if (U.viewer && d.step !== 'mockup') { try { U.viewer.dispose(); } catch (e) { } U.viewer = null; U.tp = (U.tp || 0) + 1; } else if (U.viewer && d.step === 'mockup') { try { U.viewer.dispose(); } catch (e) { } U.viewer = null; } };
LG.leave = () => { try { if (U.viewer) U.viewer.dispose(); } catch (e) { } U.viewer = null; U.tp = (U.tp || 0) + 1; };
const go = step => { const d = LG.D(); if (U.ro && step !== 'kit' && step !== 'mockup') return; if (!can(step, d) || step === d.step) return; d.step = step; U.err = ''; LG.commit(false); LG.render(); };
LG.go = go;

/* ---------- layar: brief ---------- */
const scBrief = d => {
  const b = d.br; return '<div class="lg-wrap n"><div class="lg-h1">Rancang logo &amp; brand kit profesional</div><div class="lg-sub">Isi brief singkat. Sasis Design membuat 12 konsep logo lengkap dengan palet warna, tipografi, mockup 3D fotorealistis, dan paket ekspor siap pakai.</div>' + errBox() +
    '<div class="lg-card"><label class="lg-f"><span>Nama brand *</span><input class="lg-in" id="lgName" maxlength="40" value="' + E(b.name) + '" placeholder="mis. Sasis Fulfillment" autocomplete="off"></label>' +
    '<label class="lg-f"><span>Tagline (opsional)</span><input class="lg-in" id="lgTag" maxlength="70" value="' + E(b.tagline) + '" placeholder="mis. Gudang &amp; pengiriman tepat waktu" autocomplete="off"></label>' +
    '<label class="lg-f"><span>Industri</span><select class="lg-sel" id="lgInd">' + Object.keys(LG.IND).map(k => '<option value="' + k + '"' + (k === b.industry ? ' selected' : '') + '>' + E(LG.IND[k].n) + '</option>').join('') + '</select></label>' +
    '<div class="lg-f"><span>Kepribadian brand (pilih sampai 3)</span><div class="lg-chips">' + Object.keys(LG.MOODS).map(k => '<button type="button" class="lg-chip' + (b.mood.includes(k) ? ' on' : '') + '" data-act="mood" data-v="' + k + '">' + E(LG.MOODS[k]) + '</button>').join('') + '</div></div>' +
    '<div class="lg-row" style="margin-top:8px"><button type="button" class="lg-btn p" data-act="gen" id="lgGo">✨ Buat 12 konsep</button><span class="lg-note" style="margin:0">Butuh internet untuk memuat font (Google Fonts).</span></div>' +
    '<div class="lg-f" style="margin:18px 0 0"><span>Coba contoh</span><div class="lg-ex">' + LG.EXAMPLES.map((x, i) => '<button type="button" data-act="ex" data-v="' + i + '">' + E(x[0]) + '</button>').join('') + '</div></div></div></div>';
};
/* ---------- layar: konsep ---------- */
const card = (c, d) => '<div class="lg-cc' + (U.fresh[c.id] ? ' new' : '') + '"><div class="lg-cv" data-act="pick" data-id="' + c.id + '" title="Pilih &amp; sempurnakan">' + LG.cardSvg(c, d.br) + '<button type="button" class="lg-fav' + (d.fav.includes(c.id) ? ' on' : '') + '" data-act="fav" data-id="' + c.id + '" title="Favorit" aria-label="Favorit">' + (d.fav.includes(c.id) ? '♥' : '♡') + '</button></div>' +
  '<div class="lg-cm"><span class="lg-dots">' + LG.palDots(c) + '</span><span class="t">' + E(LG.famName[c.m.fam]) + ' · ' + E((LGF[c.f[0]] || [c.f[0]])[0]) + '</span><button type="button" class="lg-btn sm g" data-act="sim" data-id="' + c.id + '" title="Variasi dari konsep ini">Mirip</button><button type="button" class="lg-btn sm p" data-act="pick" data-id="' + c.id + '">Pilih</button></div></div>';
const scConcepts = d => {
  const list = d.cons.filter(c => U.filt === 'fav' ? d.fav.includes(c.id) : true);
  return '<div class="lg-wrap"><div class="lg-tools"><div><div class="lg-h1" style="margin:0">Pilih konsep</div><div class="lg-note" style="margin:2px 0 0">' + d.cons.length + ' konsep untuk “' + E(d.br.name) + '” — ♡ simpan favorit, “Mirip” untuk variasi, “Pilih” untuk menyempurnakan.</div></div><span class="lg-sp"></span>' +
    '<div class="lg-seg"><button type="button" class="' + (U.filt !== 'fav' ? 'on' : '') + '" data-act="filt" data-v="all">Semua</button><button type="button" class="' + (U.filt === 'fav' ? 'on' : '') + '" data-act="filt" data-v="fav">♥ Favorit ' + d.fav.length + '</button></div>' +
    '<button type="button" class="lg-btn sm" data-act="brief">← Ubah brief</button><button type="button" class="lg-btn sm p" data-act="gen">↻ Buat 12 konsep baru</button></div>' + errBox() +
    (list.length ? '<div class="lg-grid">' + list.map(c => card(c, d)).join('') + '</div>' : '<div class="lg-empty">Belum ada favorit. Tekan ♡ pada konsep yang Anda suka.</div>') + '</div>';
};
/* ---------- layar: sempurnakan ---------- */
const sel = (f, opts, cls) => '<select class="lg-sel sm" data-f="' + f + '"' + (cls ? ' ' + cls : '') + '>' + opts + '</select>';
const rng = (f, lab, a, b, st) => '<div class="lg-rg"><span>' + lab + '</span><input type="range" data-f="' + f + '" data-t="n" min="' + a + '" max="' + b + '" step="' + st + '"><b data-o="' + f + '"></b></div>';
const colIn = (f, lab) => '<label class="lg-col">' + lab + '<input type="color" data-f="' + f + '"><code data-o="' + f + '"></code></label>';
const scRefine = d => {
  const sp = d.sel; if (!sp) return '<div class="lg-wrap"><div class="lg-empty">Pilih konsep dulu.</div></div>';
  return '<div class="lg-wrap"><div class="lg-ed"><div class="lg-stage"><div class="lg-tools"><div class="lg-seg" id="lgViews">' + VIEWS.map(v => '<button type="button" data-act="view" data-v="' + v[0] + '" class="' + (U.view === v[0] ? 'on' : '') + '">' + v[1] + '</button>').join('') + '</div><span class="lg-sp"></span><div class="lg-seg" id="lgBgs">' + BGS.map(v => '<button type="button" data-act="bgm" data-v="' + v[0] + '" class="' + (U.bgm === v[0] ? 'on' : '') + '">' + v[1] + '</button>').join('') + '</div></div>' +
    '<div class="lg-prev" id="lgPrev"><div class="lg-spin"></div></div><div class="lg-minis" id="lgMinis"></div></div>' +
    '<div class="lg-card lg-side" id="lgSide">' +
    '<div class="lg-sec"><h4>Nama &amp; tata letak</h4><label class="lg-f" style="margin-bottom:8px"><span>Nama brand</span><input class="lg-in sm" data-f="@name" maxlength="40"></label><label class="lg-f" style="margin-bottom:8px"><span>Tagline</span><input class="lg-in sm" data-f="@tag" maxlength="70"></label><div class="lg-2">' + '<div><div class="lg-note" style="margin:0 0 4px">Susunan</div>' + sel('lay', '<option value="h">Horizontal</option><option value="v">Vertikal</option>') + '</div><div><div class="lg-note" style="margin:0 0 4px">Tagline</div>' + sel('tg', '<option value="1">Tampilkan</option><option value="0">Sembunyikan</option>', 'data-t="b"') + '</div></div></div>' +
    '<div class="lg-sec"><h4>Warna <span class="sp"></span><span class="lg-ok" id="lgCt"></span></h4><div class="lg-pal">' + LG.PALS.map((p, i) => '<button type="button" class="lg-pb" data-act="pal" data-i="' + i + '" title="' + E(p.n) + '"><i style="background:' + p.p + '"></i><i style="background:' + p.s + '"></i><i style="background:' + p.a + '"></i></button>').join('') + '</div><div class="lg-cols">' + colIn('pal.p', 'Primer') + colIn('pal.s', 'Sekunder') + colIn('pal.a', 'Aksen') + colIn('pal.i', 'Tinta') + '</div><div class="lg-b2" style="margin-top:10px"><button type="button" class="lg-btn sm" data-act="rndpal">🎨 Acak warna</button></div></div>' +
    '<div class="lg-sec"><h4>Tipografi</h4><div class="lg-2"><div><div class="lg-note" style="margin:0 0 4px">Font judul</div>' + sel('f.0', fontOpts()) + '</div><div><div class="lg-note" style="margin:0 0 4px">Ketebalan</div>' + sel('f.1', '', 'data-t="n"') + '</div></div><div class="lg-2"><div><div class="lg-note" style="margin:0 0 4px">Font teks</div>' + sel('f.2', fontOpts(['geo', 'gro', 'rnd', 'ser', 'slb', 'mono'])) + '</div><div><div class="lg-note" style="margin:0 0 4px">Huruf</div>' + sel('cs', '<option value="upper">HURUF BESAR</option><option value="title">Kapital Awal</option><option value="lower">huruf kecil</option><option value="asis">Apa adanya</option>') + '</div></div>' +
    rng('tr', 'Jarak huruf', -0.03, 0.3, 0.005) + '<div class="lg-2"><div><div class="lg-note" style="margin:0 0 4px">Warna nama</div>' + sel('wc', '<option value="ink">Tinta</option><option value="prim">Primer</option><option value="duo">Dua nada</option>') + '</div><div><div class="lg-note" style="margin:0 0 4px">Titik akhir</div>' + sel('dot', '<option value="0">Tanpa</option><option value="1">Dengan titik</option>', 'data-t="b"') + '</div></div></div>' +
    '<div class="lg-sec"><h4>Simbol</h4><div class="lg-2"><div><div class="lg-note" style="margin:0 0 4px">Keluarga bentuk</div>' + sel('m.fam', Object.keys(LG.famName).map(k => '<option value="' + k + '">' + LG.famName[k] + '</option>').join('')) + '</div><div><div class="lg-note" style="margin:0 0 4px">&nbsp;</div><button type="button" class="lg-btn sm" style="width:100%" data-act="rndmark">🎲 Acak bentuk</button></div></div>' +
    '<div class="lg-2" data-fam="icon"><div><div class="lg-note" style="margin:0 0 4px">Ikon</div>' + sel('m.icon', (LG.ICON_NAMES || []).map(n => '<option value="' + n + '">' + E(n) + '</option>').join('')) + '</div></div>' +
    '<div data-fam="mono"><div class="lg-2"><div><div class="lg-note" style="margin:0 0 4px">Wadah</div>' + sel('m.o.cont', ['circle', 'square', 'squircle', 'hex', 'shield', 'none'].map(n => '<option value="' + n + '">' + ({ circle: 'Lingkaran', square: 'Persegi', squircle: 'Squircle', hex: 'Segi enam', shield: 'Perisai', none: 'Tanpa' })[n] + '</option>').join('')) + '</div><div><div class="lg-note" style="margin:0 0 4px">Gaya</div>' + sel('m.o.mode', '<option value="ko">Huruf lubang</option><option value="duo">Dua nada</option><option value="ring">Cincin</option>') + '</div></div><label class="lg-f" style="margin-bottom:8px"><span>Huruf (1–3)</span><input class="lg-in sm" data-f="m.o.letters" maxlength="3"></label></div>' +
    rng('m.st.rad', 'Sudut bulat', 0, 0.5, 0.01) + rng('m.st.gap', 'Celah', 0, 0.2, 0.005) + rng('m.st.sw', 'Tebal garis', 6, 16, 0.5) + rng('k', 'Ukuran simbol', 1.5, 3.6, 0.05) + rng('gp', 'Jarak ke teks', 0.15, 0.7, 0.01) + '</div>' +
    '<div class="lg-acts"><button type="button" class="lg-btn sm" data-act="revert">↺ Konsep awal</button><button type="button" class="lg-btn sm" data-act="favsel" id="lgFavSel">♡ Favorit</button><span class="lg-sp"></span><button type="button" class="lg-btn p sm" data-act="go" data-v="kit">Brand Kit →</button></div></div></div></div>';
};
const getP = (o, p) => p.split('.').reduce((a, k) => a == null ? a : a[k], o);
const setP = (o, p, v) => { const ks = p.split('.'), l = ks.pop(); const t = ks.reduce((a, k) => a[k], o); t[l] = v; };
const syncSide = () => {
  const d = LG.D(), sp = d.sel; if (!sp) return;
  $qa('#lgSide [data-f]').forEach(el => {
    const f = el.dataset.f; if (f === '@name') { if (el !== document.activeElement) el.value = d.br.name; return; } if (f === '@tag') { if (el !== document.activeElement) el.value = d.br.tagline; return; }
    if (f === 'f.1') { const ws = (LGF[sp.f[0]] || [0, 0, [400]])[2]; el.innerHTML = ws.map(w => '<option value="' + w + '">' + w + '</option>').join(''); el.value = String(sp.f[1]); return; }
    let v = getP(sp, f); if (el.dataset.t === 'b') v = v ? '1' : '0'; if (v == null) return; if (el.type === 'range' || el.tagName === 'SELECT' || el.type === 'color') { if (el.type !== 'color' || el !== document.activeElement) el.value = String(v); } else if (el !== document.activeElement) el.value = v;
    const o = $q('[data-o="' + f + '"]'); if (o) o.textContent = el.type === 'color' ? String(v).toUpperCase() : (+v).toFixed(f === 'm.st.sw' ? 1 : 2);
  });
  $qa('#lgSide [data-fam]').forEach(el => { el.hidden = el.dataset.fam !== sp.m.fam; });
  const ct = LG.contrastTxt(sp), ce = $q('#lgCt'); if (ce) { ce.textContent = (ct.ok ? 'AA ✓ ' : 'Kontras rendah ') + ct.ratio.toFixed(1) + ':1'; ce.classList.toggle('bad', !ct.ok); ce.title = 'Kontras warna primer terhadap putih (teks putih di atas primer)'; }
  const fv = $q('#lgFavSel'); if (fv) { const on = d.fav.includes(d.selFrom); fv.textContent = on ? '♥ Favorit' : '♡ Favorit'; }
};
const variantFor = bgm => bgm === 'dark' ? 'dark' : bgm === 'brand' ? (LG.isDark(LG.D().sel.pal.p) ? 'light' : 'black') : 'full';
const viewSc = (A, v, sp) => { const tg = sp.tg && LG.D().br.tagline; return v === 'h' ? (tg ? A.h : A.hn) : v === 'v' ? (tg ? A.v : A.vn) : v === 'm' ? A.m : v === 'w' ? A.w : v === 'e' ? (A.e || A.m) : A.app; };
const sz = (sc, h, v, o) => '<span class="sz" style="height:' + h + 'px">' + LG.vsvg(sc, Object.assign({ v: v || 'full', crop: true }, o || {})) + '</span>';
const minis = (A, sp) => {
  const d = LG.D(), hz = sp.tg && d.br.tagline ? A.h : A.hn; return [
    '<div class="lg-mini"><div class="l">Simbol kecil</div><div class="r">' + [48, 32, 24, 16].map(h => sz(A.m, h)).join('') + '</div></div>',
    '<div class="lg-mini"><div class="l">Horizontal kecil</div><div class="r">' + sz(hz, 40) + sz(hz, 26) + '</div></div>',
    '<div class="lg-mini"><div class="l">Satu warna</div><div class="r">' + sz(A.m, 36, 'black') + sz(hz, 28, 'black') + '</div></div>',
    '<div class="lg-mini dk"><div class="l">Latar gelap</div><div class="r">' + sz(A.m, 36, 'dark') + sz(hz, 28, 'dark') + '</div></div>',
    '<div class="lg-mini" style="background:' + sp.pal.p + '"><div class="l" style="color:' + (LG.isDark(sp.pal.p) ? 'rgba(255,255,255,.7)' : 'rgba(0,0,0,.55)') + '">Latar brand</div><div class="r">' + (() => { const v = LG.isDark(sp.pal.p) ? 'light' : 'black'; return sz(A.m, 36, v) + sz(hz, 28, v); })() + '</div></div>',
    '<div class="lg-mini"><div class="l">Ikon aplikasi</div><div class="r">' + [56, 40, 28].map(h => sz(A.app, h)).join('') + '</div></div>'].join('');
};
const paintRefine = async () => {
  const d = LG.D(), sp = d.sel; if (!sp || d.step !== 'refine') return; const my = U.rp = (U.rp || 0) + 1, pv = $q('#lgPrev'); let A;
  try { A = await LG.prep(sp); } catch (e) { if (my !== U.rp) return; if (U.good) { d.sel = LG.clone(U.good); } syncSide(); msg('Pengaturan itu tidak dapat digambar — dikembalikan. ' + (e && e.message ? String(e.message).slice(0, 120) : ''), '⚠'); if (U.good) { U.rp++; return paintRefine(); } return; }
  if (my !== U.rp || d.step !== 'refine') return; U.A = A; U.good = LG.clone(sp);
  const bm = U.bgm, pvEl = $q('#lgPrev'); if (!pvEl) return; pvEl.className = 'lg-prev' + (bm === 'dark' ? ' b-dark' : bm === 'brand' ? ' b-brand' : bm === 'tint' ? ' b-tint' : ''); pvEl.style.setProperty('--pb', sp.pal.p); pvEl.style.setProperty('--pt', LG.mix(sp.pal.p, '#ffffff', 0.9));
  const sc = viewSc(A, U.view, sp), v = U.view === 'a' ? 'full' : variantFor(bm); pvEl.innerHTML = sc ? LG.vsvg(sc, { v, crop: true, pad: U.view === 'a' ? 0 : 0 }) : '<div class="lg-empty">Tidak tersedia</div>';
  if (U.view === 'a') { const s = pvEl.querySelector('svg'); if (s) s.style.cssText = 'width:min(300px,60%);height:auto'; } else if (U.view === 'm' || U.view === 'e') { const s = pvEl.querySelector('svg'); if (s) s.style.cssText = 'height:min(100%,360px);width:auto'; }
  const mi = $q('#lgMinis'); if (mi) mi.innerHTML = minis(A, sp); syncSide();
};
LG.paintRefine = paintRefine;
const queue = () => { clearTimeout(U.qt); U.qt = setTimeout(paintRefine, 40); clearTimeout(U.ct); U.ct = setTimeout(() => LG.commit(true), 900); LG.commit(false); };
/* ---------- layar: brand kit ---------- */
const shotKey = () => { const d = LG.D(); return d.sel ? JSON.stringify([d.sel, d.br.name, d.br.tagline]) : ''; };
const scKit = d => {
  const sp = d.sel; if (!sp) return '<div class="lg-wrap"><div class="lg-empty">Pilih konsep dulu.</div></div>'; const cs = LG.colorRows(sp, d.br), fn = LG.fontRows(sp), gf = f => 'https://fonts.google.com/specimen/' + encodeURIComponent(f.family.replace(/ /g, '+'));
  return '<div class="lg-wrap"><div class="lg-tools"><div><div class="lg-h1" style="margin:0">Brand Kit</div><div class="lg-note" style="margin:2px 0 0">Papan identitas visual — logo, warna, tipografi, aturan pakai, dan aplikasi.</div></div><span class="lg-sp"></span>' + (U.ro ? '' : '<button type="button" class="lg-btn sm" data-act="refine">← Sempurnakan</button><button type="button" class="lg-btn sm" data-act="dlboard">⬇ Papan PNG</button><button type="button" class="lg-btn sm" data-act="dlpdf">⬇ Pedoman PDF</button>') + '<button type="button" class="lg-btn sm p" data-act="go" data-v="mockup">Mockup 3D →</button></div>' + errBox() +
    '<div class="lg-board" id="lgBoard"><div class="lg-empty"><div class="lg-spin" style="margin:0 auto 12px"></div>Menyusun papan…</div></div>' +
    '<div class="lg-info"><div class="lg-card"><h4 style="font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:var(--text-3);margin-bottom:8px">Palet warna</h4><table class="lg-tbl">' + cs.map(c => '<tr><td style="width:34px"><span class="lg-sw" style="background:' + c.hex + '"></span></td><td><b>' + c.nama + '</b></td><td><button type="button" class="lg-cp" data-act="copy" data-v="' + c.hex + '" title="Salin HEX">' + c.hex + '</button></td><td style="color:var(--text-3);font-size:11px">RGB ' + c.rgb.join(' ') + '<br>CMYK ' + c.cmyk.join(' ') + '</td></tr>').join('') + '</table></div>' +
    '<div class="lg-card"><h4 style="font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:var(--text-3);margin-bottom:8px">Tipografi</h4><table class="lg-tbl"><tr><td><b>Judul &amp; wordmark</b></td><td>' + E(fn.heading.family) + ' ' + fn.heading.weight + '</td><td><a href="' + gf(fn.heading) + '" target="_blank" rel="noopener">Google Fonts ↗</a></td></tr><tr><td><b>Teks isi</b></td><td>' + E(fn.body.family) + ' ' + fn.body.weight + '</td><td><a href="' + gf(fn.body) + '" target="_blank" rel="noopener">Google Fonts ↗</a></td></tr></table><div class="lg-note">Kedua font gratis (lisensi SIL OFL) dan boleh dipakai komersial.</div></div>' +
    '<div class="lg-card"><h4 style="font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:var(--text-3);margin-bottom:8px">Aturan pakai</h4><div style="font-size:12.5px;line-height:1.7;color:var(--text-2)">• Area aman: sisakan ruang selebar tinggi simbol di sekeliling logo.<br>• Ukuran minimum: horizontal 96 px / 30 mm, simbol 24 px / 10 mm.<br>• Latar gelap: pakai varian putih atau “latar gelap”.<br>• Jangan diregangkan, diputar, diganti warna, atau diberi bayangan.</div></div></div>' +
    (LG.hasGL() && !U.ro ? '<div class="lg-card" style="margin-top:14px;display:flex;gap:12px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:200px"><b>Tambahkan mockup 3D ke papan</b><div class="lg-note" style="margin:2px 0 0">Papan di atas memakai ilustrasi datar untuk bagian “Aplikasi”. Render 4 mockup 3D (kartu nama, mug, kardus, aplikasi) untuk menggantinya.</div></div><button type="button" class="lg-btn" data-act="boardshots">' + (Object.keys(U.shots).length ? '↻ Render ulang mockup' : '🎬 Render mockup ke papan') + '</button></div>' : '') + '</div>';
};
const paintKit = async () => {
  const d = LG.D(), sp = d.sel, host = $q('#lgBoard'); if (!sp || !host) return; const my = U.kp = (U.kp || 0) + 1;
  try {
    const A = await LG.prep(sp); if (my !== U.kp || d.step !== 'kit') return; if (U.shotsKey !== shotKey()) { U.shots = {}; U.shotsKey = shotKey(); }
    const svg = LG.board(sp, d.br, A, { shots: U.shots, date: LG.rel }); if (U.board && U.board.url) URL.revokeObjectURL(U.board.url); const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); U.board = { url, svg, A };
    const h = $q('#lgBoard'); if (h) h.innerHTML = '<img alt="Brand board" src="' + url + '">';
  } catch (e) { const h = $q('#lgBoard'); if (h) h.innerHTML = '<div class="lg-err" style="margin:14px">' + E(e && e.message || e) + '</div>'; }
};
const mkShots = async () => {
  const d = LG.D(), sp = d.sel; if (!sp || !LG.hasGL()) return; setBusy('Merender mockup untuk papan…', 0);
  try { const A = await LG.prep(sp), ids = ['cards', 'mug', 'box', 'phone']; U.shots = {}; U.shotsKey = shotKey(); let i = 0; for (const id of ids) { const cv = await LG.render3D(A, id, d.mk.vars[id] || {}, null, 1000, 667, 24, f => setBusy('Merender mockup untuk papan… ' + (id), (i + f) / ids.length)); U.shots[id] = LG.shotURL(cv, 1000); i++; } } catch (e) { U.err = 'Render 3D gagal: ' + (e && e.message || e); }
  setBusy(''); LG.render(true);
};
/* ---------- layar: mockup 3D ---------- */
const scMockup = d => {
  if (!d.sel) return '<div class="lg-wrap"><div class="lg-empty">Pilih konsep dulu.</div></div>';
  return '<div class="lg-wrap"><div class="lg-tools"><div><div class="lg-h1" style="margin:0">Mockup 3D</div><div class="lg-note" style="margin:2px 0 0">Seret untuk memutar · roda mouse / cubit untuk zoom · klik dua kali untuk reset kamera.</div></div><span class="lg-sp"></span><button type="button" class="lg-btn sm" data-act="mkreset">⟲ Atur ulang kamera</button>' + (U.ro ? '' : '<button type="button" class="lg-btn sm" data-act="mkpng">⬇ Unduh PNG HD</button><button type="button" class="lg-btn sm p" data-act="go" data-v="export">Ekspor →</button>') + '</div>' + errBox() +
    '<div class="lg-mk"><div class="lg-scenes" id="lgScenes">' + G3.SCENES.map(s => '<button type="button" class="lg-sc' + (s.id === d.mk.scene ? ' on' : '') + '" data-act="scene" data-id="' + s.id + '"><div class="im" id="lgT_' + s.id + '"></div><span>' + E(s.name) + '</span></button>').join('') + '</div>' +
    '<div><div class="lg-view" id="lgView"><div class="lg-vp"><i></i></div><div class="lg-vh" id="lgVh"></div></div><div class="lg-note" id="lgMkNote"></div></div><div class="lg-card" id="lgVars"></div></div></div>';
};
const varsPanel = () => {
  const d = LG.D(), def = G3.sceneById(d.mk.scene), v = U.viewer ? U.viewer.vars : (d.mk.vars[d.mk.scene] || {}), box = $q('#lgVars'); if (!box || !def) return;
  box.innerHTML = '<div style="font-weight:800;font-size:14px">' + E(def.name) + '</div><div class="lg-note" style="margin:0 0 12px">' + E(def.desc || '') + '</div>' + (def.vars || []).map(x => '<label class="lg-f"><span>' + E(x.label) + '</span><select class="lg-sel sm" data-act="mvar" data-k="' + x.k + '">' + x.opts.map(o => '<option value="' + o[0] + '"' + ((v[x.k] || x.opts[0][0]) === o[0] ? ' selected' : '') + '>' + E(o[1]) + '</option>').join('') + '</select></label>').join('') +
    '<div class="lg-note">Warna & logo mengikuti brand Anda. Kualitas bertambah beberapa detik setelah kamera diam.</div>';
};
const thumbPaint = id => { const t = $q('#lgT_' + id); if (!t || !U.thumbs[id]) return; t.classList.add('ok'); t.innerHTML = '<img alt="" src="' + U.thumbs[id] + '">'; };
const mockEnter = async () => {
  const d = LG.D(), sp = d.sel, host = $q('#lgView'); if (!sp || !host) return; const my = U.mp = (U.mp || 0) + 1; Object.keys(U.thumbs).forEach(thumbPaint);
  if (!LG.hasGL()) { host.innerHTML = '<div class="lg-empty" style="padding:60px 20px">Peramban atau perangkat ini tidak mendukung WebGL, jadi pratinjau 3D tidak tersedia. Logo, brand board, ikon, dan paket ekspor tetap dapat dipakai.</div>'; return; }
  host.insertAdjacentHTML('beforeend', '<div class="lg-busy" id="lgVB" style="background:transparent"><div class="lg-spin"></div><div>Menyiapkan studio 3D…</div></div>');
  let A; try { A = await LG.prep(sp); await G3.load(); } catch (e) { if (my === U.mp) { const b = $q('#lgVB'); if (b) b.innerHTML = '<div class="lg-err" style="max-width:420px">Studio 3D tidak dapat dimuat: ' + E(e && e.message || e) + '<br>Periksa koneksi internet lalu muat ulang halaman ini.</div>'; } return; }
  if (my !== U.mp || d.step !== 'mockup') return; U.A = A;
  try {
    const v = U.viewer = new LG.Viewer(host, { N: 40, dpr: 1.5 }); await v.init(A); if (my !== U.mp || U.viewer !== v) { v.dispose(); return; }
    v.onProgress = p => { const b = $q('.lg-vp i'); if (b) b.style.width = Math.round(p * 100) + '%'; const h = $q('#lgVh'); if (h) h.textContent = p >= 1 ? 'Kualitas penuh' : p > 0 ? 'Menajamkan… ' + Math.round(p * 100) + '%' : 'Seret untuk memutar'; };
    v.setScene(d.mk.scene, d.mk.vars[d.mk.scene]); const b = $q('#lgVB'); if (b) b.remove(); varsPanel();
  } catch (e) { const b = $q('#lgVB'); if (b) b.innerHTML = '<div class="lg-err" style="max-width:420px">Pratinjau 3D gagal dimulai: ' + E(e && e.message || e) + '</div>'; return; }
  const key = shotKey(); if (U.thumbKey !== key) { U.thumbKey = key; U.thumbs = {}; } const mine = ++U.tp; const need = G3.SCENES.map(s => s.id).filter(id => !U.thumbs[id]);
  if (need.length) { try { await LG.thumbs3D(A, 360, 240, (id, url) => { if (U.thumbKey !== key) return; U.thumbs[id] = url; thumbPaint(id); }, need, 5, () => mine !== U.tp || U.mp !== my); } catch (e) { } }
};
/* ---------- layar: ekspor ---------- */
const scExport = d => {
  if (!d.sel) return '<div class="lg-wrap"><div class="lg-empty">Pilih konsep dulu.</div></div>'; const ex = d.ex, gl = LG.hasGL();
  const row = (k, t, s, off) => '<label class="lg-chk"><input type="checkbox" data-ex="' + k + '"' + (ex[k] && !off ? ' checked' : '') + (off ? ' disabled' : '') + '><div><b>' + t + '</b><small>' + s + '</small></div></label>';
  return '<div class="lg-wrap n"><div class="lg-h1">Ekspor paket brand kit</div><div class="lg-sub">Satu berkas ZIP berisi semua yang dibutuhkan untuk meluncurkan “' + E(d.br.name) + '” — dari file logo sampai favicon dan gambar media sosial.</div>' + errBox() +
    '<div class="lg-card">' + row('logo', 'Logo — SVG · PNG · PDF vektor', 'Horizontal, vertikal, wordmark, simbol, emblem × warna / hitam / putih / latar gelap (± 60 berkas)') + row('icon', 'Ikon aplikasi &amp; favicon', 'Ikon 1024–120 px, favicon.ico &amp; .svg, apple-touch-icon, manifest web, snippet &lt;head&gt;') + row('social', 'Gambar media sosial', 'Foto profil, sampul LinkedIn / X / Facebook, banner YouTube, Open Graph, story') + row('board', 'Brand board &amp; pedoman PDF', 'Papan identitas visual lengkap (SVG, PNG 2400 px, PDF)') + row('guide', 'Pedoman teknis', 'brand-guidelines.json, brand.css (variabel warna &amp; font), daftar HEX / RGB / CMYK') +
    row('mockup', 'Mockup 3D fotorealistis', gl ? '10 gambar JPG 1920×1280 hasil render studio 3D — ± 1–3 menit' : 'Tidak tersedia: perangkat ini tidak mendukung WebGL', !gl) +
    '<div class="lg-row" style="margin-top:14px"><button type="button" class="lg-btn p" data-act="pack" id="lgPackBtn">⬇ Unduh paket (.zip)</button><span class="lg-note" style="margin:0" id="lgPackNote"></span></div><div id="lgPackP" style="margin-top:12px"></div></div>' +
    '<div class="lg-h1" style="font-size:16px;margin:24px 0 6px">Unduhan cepat</div><div class="lg-quick">' +
    [['qsvg', 'Logo horizontal', 'SVG'], ['qpng', 'Logo horizontal', 'PNG transparan'], ['qmark', 'Simbol', 'SVG'], ['qapp', 'Ikon aplikasi', 'PNG 1024'], ['qico', 'Favicon', 'ICO'], ['qpdf', 'Logo vektor', 'PDF'], ['qboard', 'Brand board', 'PNG']].map(q => '<button type="button" class="lg-btn" data-act="' + q[0] + '" style="justify-content:space-between"><span>' + q[1] + '</span><span style="color:var(--text-3);font-weight:600">' + q[2] + '</span></button>').join('') + '</div></div>';
};
const quick = async k => {
  const d = LG.D(), sp = d.sel, br = d.br; if (!sp) return; setBusy('Menyiapkan berkas…', -1);
  try {
    const A = await LG.prep(sp), sl = LG.slug(br), sc = sp.tg && br.tagline ? A.h : A.hn;
    if (k === 'qsvg') LG.download(sl + '-horizontal.svg', new Blob([LG.svg(sc, { title: br.name })], { type: 'image/svg+xml' }));
    else if (k === 'qpng') { const f = 2000 / Math.max(sc.W, sc.H); LG.download(sl + '-horizontal.png', new Blob([await LG.canvasBytes(LG.toCanvas(sc, Math.round(sc.W * f), Math.round(sc.H * f), { crop: false }))], { type: 'image/png' })); }
    else if (k === 'qmark') LG.download(sl + '-symbol.svg', new Blob([LG.svg(A.m, { title: br.name })], { type: 'image/svg+xml' }));
    else if (k === 'qapp') LG.download(sl + '-app-icon-1024.png', new Blob([await LG.canvasBytes(LG.toCanvas(LG.appIcon(sp, br, { sq: true }), 1024, 1024, { crop: false }))], { type: 'image/png' }));
    else if (k === 'qico') { const p = async s => ({ s, d: await LG.canvasBytes(LG.toCanvas(A.app, s, s, { crop: false })) }); LG.download('favicon.ico', new Blob([LG.ico([await p(16), await p(32), await p(48)])], { type: 'image/x-icon' })); }
    else if (k === 'qpdf') LG.download(sl + '-horizontal.pdf', LG.pdf([LG.pdfLogo(sc, { v: 'full' })], br.name));
    else if (k === 'qboard') { const r = await LG.boardFiles(sp, br, A, U.shots, {}); LG.download(sl + '-brand-board.png', new Blob([r.files[1].d], { type: 'image/png' })); }
  } catch (e) { U.err = 'Gagal membuat berkas: ' + (e && e.message || e); LG.render(true); }
  setBusy('');
};
const doPack = async () => {
  const d = LG.D(), sp = d.sel; if (!sp) return; const btn = $q('#lgPackBtn'), pp = $q('#lgPackP'), note = $q('#lgPackNote'); if (btn) btn.disabled = true; U.packing = true;
  const upd = (f, l) => { const e = $q('#lgPackP'); if (e) e.innerHTML = '<div class="lg-pg"><i style="width:' + Math.round(f * 100) + '%"></i></div><div class="lg-note" style="margin-top:6px">' + E(l || '') + ' ' + Math.round(f * 100) + '%</div>'; }; upd(0, 'Memulai…');
  try {
    const A = await LG.prep(sp); const ex = d.ex, mk = !!ex.mockup && LG.hasGL(); const r = await LG.pack(sp, d.br, { logo: !!ex.logo, icon: !!ex.icon, social: !!ex.social, board: !!ex.board, guide: !!ex.guide, mockup: mk, mockupN: 36, vars: d.mk.vars, shots: mk ? null : (Object.keys(U.shots).length ? U.shots : null), onProgress: upd });
    LG.download(r.name, r.blob); const e = $q('#lgPackP'); if (e) e.innerHTML = '<div class="lg-ok" style="margin-top:4px">✓ ' + r.count + ' berkas · ' + (r.blob.size / 1048576).toFixed(1) + ' MB — ' + E(r.name) + '</div>';
  } catch (e) { const el = $q('#lgPackP'); if (el) el.innerHTML = '<div class="lg-err">Gagal membuat paket: ' + E(e && e.message || e) + '</div>'; }
  U.packing = false; const b2 = $q('#lgPackBtn'); if (b2) b2.disabled = false;
};
/* ---------- tabel layar & hook ---------- */
const SCREENS = { brief: scBrief, concepts: scConcepts, refine: scRefine, kit: scKit, mockup: scMockup, export: scExport };
const AFTER = { brief: () => { }, concepts: () => { }, refine: () => { syncSide(); paintRefine(); }, kit: () => { paintKit(); }, mockup: () => { mockEnter(); }, export: () => { } };
/* ---------- aksi ---------- */
const doGen = async () => {
  const d = LG.D(); if (U.ro) return; const n = $q('#lgName'); if (n) d.br.name = _S(n.value, 40).trim(); const t = $q('#lgTag'); if (t) d.br.tagline = _S(t.value, 70).trim();
  if (!d.br.name) { U.err = 'Nama brand wajib diisi.'; LG.render(); const i = $q('#lgName'); if (i) i.focus(); return; }
  U.err = ''; U.cache = {}; setBusy('Memuat font & merancang konsep…', -1); const my = ++U.gen;
  try { await LG.makeConcepts(12); if (my !== U.gen) return; d.step = 'concepts'; U.filt = 'all'; LG.commit(true); } catch (e) { U.err = e && e.message || String(e); }
  setBusy(''); LG.render();
};
const doSim = async id => { const d = LG.D(); if (U.ro) return; setBusy('Membuat variasi…', -1); try { await LG.makeSimilar(id); U.filt = 'all'; LG.commit(true); } catch (e) { U.err = e && e.message || String(e); } setBusy(''); LG.render(); };
const copyTxt = async t => { try { await navigator.clipboard.writeText(t); msg('Disalin: ' + t, '📋'); } catch (e) { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); msg('Disalin: ' + t, '📋'); } catch (x) { } a.remove(); } };
const onClick = async e => {
  const t = e.target.closest('[data-act]'); if (!t || !U.root.contains(t)) return; const act = t.dataset.act, d = LG.D(), id = t.dataset.id, v = t.dataset.v;
  if (act === 'go') return go(v);
  if (act === 'copy') return copyTxt(v);
  if (act === 'view') { U.view = v; $qa('#lgViews button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); return paintRefine(); }
  if (act === 'bgm') { U.bgm = v; $qa('#lgBgs button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); return paintRefine(); }
  if (act === 'scene') { if (!U.viewer) return; d.mk.scene = id; U.viewer.setScene(id, d.mk.vars[id]); $qa('.lg-sc').forEach(b => b.classList.toggle('on', b.dataset.id === id)); varsPanel(); LG.commit(false); return; }
  if (act === 'mkreset') { if (U.viewer) U.viewer.resetCam(); return; }
  if (act.startsWith('q') && !U.ro) return quick(act);
  if (U.ro) return;
  if (act === 'mood') { const b = d.br, i = b.mood.indexOf(v); if (i >= 0) { if (b.mood.length > 1) b.mood.splice(i, 1); } else { if (b.mood.length >= 3) b.mood.shift(); b.mood.push(v); } $qa('.lg-chip').forEach(c => c.classList.toggle('on', b.mood.includes(c.dataset.v))); return; }
  if (act === 'ex') { const x = LG.EXAMPLES[+v]; if (!x) return; Object.assign(d.br, { name: x[0], tagline: x[1], industry: x[2], mood: x[3].slice() }); return LG.render(); }
  if (act === 'gen') return doGen();
  if (act === 'brief') { d.step = 'brief'; LG.commit(false); return LG.render(); }
  if (act === 'refine') return go('refine');
  if (act === 'filt') { U.filt = v; return LG.render(true); }
  if (act === 'fav') { e.stopPropagation(); const i = d.fav.indexOf(id); if (i >= 0) d.fav.splice(i, 1); else d.fav.push(id); LG.commit(false); if (U.filt === 'fav') return LG.render(true); t.classList.toggle('on', i < 0); t.textContent = i < 0 ? '♥' : '♡'; const fb = $q('#lgFavSel'); if (fb) syncSide(); return; }
  if (act === 'sim') return doSim(id);
  if (act === 'pick') { const c = d.cons.find(x => x.id === id); if (!c) return; d.sel = LG.clone(c); d.selFrom = id; d.step = 'refine'; U.view = c.lay === 'v' ? 'v' : 'h'; U.good = null; LG.commit(true); return LG.render(); }
  if (act === 'pal') { const p = LG.PALS[+t.dataset.i], sp = d.sel; if (!p || !sp) return; sp.pal = { p: p.p, s: p.s, a: p.a, i: p.i, bg: p.bg }; syncSide(); return queue(); }
  if (act === 'rndpal') { const sp = d.sel; if (!sp) return; const r = LG.rng((Math.random() * 4294967295) >>> 0), ind = LG.IND[d.br.industry] || LG.IND.umum, hue = r.chance(0.6) ? r.pick(ind.hues) + r.range(-30, 30) : r.range(0, 360); sp.pal = LG.palFrom(r, ((hue % 360) + 360) % 360, d.br.mood.join(' ') + ' ' + ind.mood); syncSide(); return queue(); }
  if (act === 'rndmark') { const sp = d.sel; if (!sp) return; sp.m.seed = (Math.random() * 4294967295) >>> 0; return queue(); }
  if (act === 'revert') { const c = d.cons.find(x => x.id === d.selFrom); if (!c) return; d.sel = LG.clone(c); U.good = null; syncSide(); return queue(); }
  if (act === 'favsel') { const i = d.fav.indexOf(d.selFrom); if (i >= 0) d.fav.splice(i, 1); else if (d.selFrom) { if (!d.cons.some(c => c.id === d.selFrom)) d.cons.push(LG.clone(d.sel)); d.fav.push(d.selFrom); } syncSide(); return LG.commit(false); }
  if (act === 'dlboard' || act === 'dlpdf') { if (!U.board) return; setBusy('Menyiapkan berkas…', -1); try { const r = await LG.boardFiles(d.sel, d.br, U.board.A, U.shots, {}), sl = LG.slug(d.br); if (act === 'dlboard') LG.download(sl + '-brand-board.png', new Blob([r.files[1].d], { type: 'image/png' })); else LG.download(sl + '-pedoman-brand.pdf', new Blob([r.files[2].d], { type: 'application/pdf' })); } catch (x) { U.err = 'Gagal: ' + (x && x.message || x); LG.render(true); } return setBusy(''); }
  if (act === 'boardshots') return mkShots();
  if (act === 'mkpng') {
    if (!U.viewer || !d.sel) return; const sc = d.mk.scene; setBusy('Merender PNG HD…', 0);
    try { const cv = await LG.render3D(U.A, sc, U.viewer.vars, U.viewer.orbit(), 2400, 1600, 64, f => setBusy('Merender PNG HD… ' + Math.round(f * 100) + '%', f)); const bl = await new Promise(r => cv.toBlob(r, 'image/png')); LG.download(LG.slug(d.br) + '-mockup-' + sc + '.png', bl); } catch (x) { U.err = 'Render gagal: ' + (x && x.message || x); LG.render(true); } return setBusy('');
  }
  if (act === 'pack') return doPack();
};
const onInput = e => {
  const t = e.target, d = LG.D(); if (U.ro) return;
  if (t.id === 'lgName') { d.br.name = _S(t.value, 40); LG.commit(false); return; } if (t.id === 'lgTag') { d.br.tagline = _S(t.value, 70); LG.commit(false); return; }
  if (t.id === 'lgInd') { d.br.industry = t.value; LG.commit(false); return; }
  if (t.dataset && t.dataset.f && t.type === 'range') return edit(t);
  if (t.dataset && t.dataset.f && (t.type === 'color' || t.tagName === 'INPUT')) return edit(t);
};
const onChange = e => {
  const t = e.target, d = LG.D(); if (U.ro) return;
  if (t.id === 'lgInd') { d.br.industry = t.value; LG.commit(false); return; }
  if (t.dataset && t.dataset.ex) { d.ex[t.dataset.ex] = t.checked ? 1 : 0; LG.commit(false); return; }
  if (t.dataset && t.dataset.act === 'mvar') { if (!U.viewer) return; U.viewer.setVar(t.dataset.k, t.value); d.mk.vars[d.mk.scene] = Object.assign({}, U.viewer.vars); LG.commit(false); return; }
  if (t.dataset && t.dataset.f && t.tagName === 'SELECT') return edit(t);
};
const edit = t => {
  const d = LG.D(), sp = d.sel, f = t.dataset.f; if (!sp) return; let v = t.value; if (t.type === 'range' || t.dataset.t === 'n') v = +v; else if (t.dataset.t === 'b') v = v === '1';
  if (f === '@name') { d.br.name = _S(v, 40); U.cache = {}; return queue(); } if (f === '@tag') { d.br.tagline = _S(v, 70); U.cache = {}; return queue(); }
  if (f === 'm.o.letters') v = _S(v, 3).toUpperCase(); if (f === 'tg') v = !!v; if (f === 'dot') v = !!v;
  if (f === 'm.fam') { LG.fam2(sp, v); } else setP(sp, f, v);
  if (f.startsWith('pal.')) sp.pal.bg = LG.fromLch(0.975, 0.008, LG.lch(sp.pal.p)[2]);
  if (f === 'f.0') { sp.f[1] = LG.nearW(sp.f[0], sp.f[1]); if (sp.wc === 'duo') sp.f[4] = LG.nearW(sp.f[0], Math.max(300, sp.f[1] - 300)); }
  if (f === 'f.1' && sp.wc === 'duo') sp.f[4] = LG.nearW(sp.f[0], Math.max(300, sp.f[1] - 300));
  if (f === 'f.2') sp.f[3] = LG.nearW(sp.f[2], sp.f[3]);
  if (f === 'wc') sp.f[4] = v === 'duo' ? LG.nearW(sp.f[0], Math.max(300, sp.f[1] - 300)) : 0;
  if (f === 'lay') U.view = v === 'v' ? 'v' : 'h', $qa('#lgViews button').forEach(b => b.classList.toggle('on', b.dataset.v === U.view));
  if (f === 'm.fam' || f === 'f.0' || f === 'f.2') syncSide(); else { const o = $q('[data-o="' + f + '"]'); if (o) o.textContent = t.type === 'color' ? String(v).toUpperCase() : (+v).toFixed(f === 'm.st.sw' ? 1 : 2); }
  queue();
};
LG.show = () => { if (!U.root) return; LG.render(); };
LG.doGen = doGen; LG.doSim = doSim;
