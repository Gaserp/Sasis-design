/* ================= Penyambung ke aplikasi Sasis Design (mode Logo) ================= */
LG.HOST = (() => { try { return typeof state !== 'undefined' && !!state && typeof MODE !== 'undefined' && typeof plApply === 'function' && typeof render === 'function' && typeof pushHistory === 'function'; } catch (e) { return false; } })();
LG.isLogo = () => { try { return LG.HOST && state.mode === 'logo'; } catch (e) { return false; } };
LG.injectCSS = () => { if (document.getElementById('lgCss')) return; const s = document.createElement('style'); s.id = 'lgCss'; s.textContent = LG.CSS + LG.CSS2; document.head.appendChild(s); };
LG.CSS2 = `
html.lg-on #unitBadge,html.lg-on #rulerBtn,html.lg-on #gridBtn,html.lg-on #view3dBtn,html.lg-on #cmdBtn,html.lg-on #sdCmBtn,html.lg-on #lpToggle,html.lg-on #rpToggle{display:none!important}
html.lg-hold #startScreen{display:none!important}
.ss-prev.lg-pv{display:grid;place-items:center;background:linear-gradient(135deg,#eef2ff,#fdf2f8);border-radius:8px}
.ss-prev.lg-pv svg{width:100%;height:100%;max-height:120px}
`;
const _gid = id => document.getElementById(id);
LG.fitTop = () => { const r = _gid('lgRoot'), h = document.querySelector('.hdr'); if (r && h) r.style.setProperty('--lg-top', Math.max(0, Math.round(h.getBoundingClientRect().bottom)) + 'px'); };
LG.showRoot = () => {
  LG.injectCSS(); let r = _gid('lgRoot');
  if (!r) { r = document.createElement('section'); r.id = 'lgRoot'; r.setAttribute('aria-label', 'Studio Logo dan Brand'); document.body.appendChild(r); LG.mount(r); }
  r.hidden = false; document.documentElement.classList.add('lg-on'); LG.fitTop(); return r;
};
LG.hideRoot = () => { const r = _gid('lgRoot'); if (r && !r.hidden) { LG.leave(); r.hidden = true; } document.documentElement.classList.remove('lg-on'); };
const _sigOf = () => { try { return (U.ro ? 'r' : 'w') + JSON.stringify(LG.D()); } catch (e) { return ''; } };
LG.hostRender = () => {
  const r = LG.showRoot(); U.ro = !!(typeof SD !== 'undefined' && SD && SD.viewer); const s = _sigOf();
  if (r.firstChild && U.sig === s) return; U.sig = s; try { U.lastName = LG.D().br.name; } catch (e) { } LG.render();
};
/* thumbnail proyek (JPEG) untuk Proyek saya / layar awal / cloud */
LG.thumbJpeg = async () => {
  const d = LG.D(), sp = d.sel; if (!sp) return null;
  try { const A = await LG.prep(sp), sc = sp.tg && d.br.tagline ? A.h : A.hn, cv = LG.toCanvas(sc, 720, 450, { bg: '#ffffff', pad: 0.2 }), o = document.createElement('canvas'); o.width = 360; o.height = 225; const c = o.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(cv, 0, 0, 360, 225); return o.toDataURL('image/jpeg', 0.8); } catch (e) { return null; }
};

if (LG.HOST) (() => {
  const $1 = s => document.querySelector(s), esc2 = LG.esc;
  /* ---- 1. daftar mode ---- */
  MODE.logo = { n: 'Logo', t: 'Logo & Brand' };
  DEFAULT_LAYERS.logo = [{ id: 'L1', name: 'Brand', visible: true, locked: false }];
  PL_DEFNAME.logo = 'Logo baru';
  LIB.logo = [{ type: 'lgmark', label: 'Logo', icon: '🎨', w: 100, h: 100, fill: '#ffffff' }];
  KNOWN_TYPES.add('lgmark');
  if (typeof TPL !== 'undefined' && TPL && !TPL.logo) TPL.logo = [];
  /* ---- 2. data logo ikut tersimpan di proyek (state.an.lg) ---- */
  { const _spd = sanitizeProjectData; sanitizeProjectData = function (d) { const r = _spd.apply(this, arguments); if (r && r.mode === 'logo') { r.an = r.an || {}; r.an.lg = LG.lgSan(d && d.an && d.an.lg); } return r; }; }
  { const _ppd = plPutData; plPutData = function (data, id) { const r = _ppd.apply(this, arguments); try { if (r && data && data.mode === 'logo' && data.an && data.an.lg) { const o = JSON.parse(lsGet(PL_P + id)); o.an = data.an; plSet(PL_P + id, JSON.stringify(o)); } } catch (e) { } return r; }; }
  { const _pdl = plDownload; plDownload = function (id, kind) {
    if (kind !== 'slot' && id !== state.project.id) {
      try { const raw = lsGet(PL_P + id); if (raw && raw.slice(0, 80).indexOf('"mode":"logo"') > -1) { const data = sanitizeProjectData(JSON.parse(raw)); const out = { version: 7, mode: data.mode, pages: data.pages, curPage: data.curPage, project: { ...data.project, id }, unit: data.unit, printScale: data.printScale, gridSizeMM: data.gridSizeMM, pageSetup: data.pageSetup, s3: data.s3, an: data.an, exportedAt: new Date().toISOString() }, name = plFileName(data.project); dl(JSON.stringify(out, null, 2), name, 'application/json'); toast('Diunduh: ' + name, '⬇'); return; } } catch (e) { }
    }
    return _pdl.apply(this, arguments);
  }; }
  /* ---- 3. render: di mode Logo tampilkan Studio, bukan kanvas ---- */
  { const _render = render; render = function () {
    if (LG.isLogo()) { try { updateStatus(); updateHdrBadge(); } catch (e) { } LG.hostRender(); return; }
    if (_gid('lgRoot')) LG.hideRoot();
    if (state.an && state.an.lg) delete state.an.lg;
    return _render.apply(this, arguments);
  }; }
  /* ---- 4. simpan: penanda agar proyek logo dianggap "berisi", nama proyek ikut nama brand ---- */
  const MARK = () => ({ id: 'lgm1', type: 'lgmark', x: 0, y: 0, w: 100, h: 100, rotation: 0, label: 'Logo', fill: '#ffffff', stroke: '#cbd5e1', textColor: '#0f172a', fontSize: 10, opacity: 1, locked: true, groupId: null, layerId: ((state.pages[0] && state.pages[0].layers[0]) || {}).id || 'L1' });
  LG.host.commit = push => {
    if (!LG.isLogo() || U.ro) return;
    try {
      const d = LG.D(), nm = d.br.name;
      if (nm) {
        const pg = state.pages[0]; if (pg && !pg.elements.some(e => e.type === 'lgmark')) pg.elements.push(MARK());
        const pn = state.project.name; if ((pn === PL_DEFNAME.logo || pn === U.lastName) && nm !== pn) state.project.name = str(nm, 80);
        U.lastName = nm;
      }
    } catch (e) { }
    if (push) pushHistory(); else { state.dirty = true; scheduleAutosave(); }
    try { updateHdrBadge(); updateStatus(); } catch (e) { }
  };
  const flush = () => { if (U.ct) { clearTimeout(U.ct); U.ct = 0; LG.commit(true); } };
  { const _ptn = plThumbNow; plThumbNow = function () { return LG.isLogo() ? LG.thumbJpeg() : _ptn.apply(this, arguments); }; }
  /* ---- 5. tab mode ke-4 di header ---- */
  { const tabs = $1('.mode-tabs'); if (tabs && !tabs.querySelector('[data-mode="logo"]')) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'mode-tab' + (state.mode === 'logo' ? ' active' : ''); b.dataset.mode = 'logo'; b.title = 'Logo & Brand Studio — rancang logo, brand kit, mockup 3D';
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.6 7.6"/><circle cx="11" cy="11" r="2"/></svg>Logo';
    b.onclick = () => plModeClick('logo'); tabs.appendChild(b); try { sdFitSoon(); } catch (e) { }
  } }
  /* ---- 6. layar awal: pilihan "Logo" ---- */
  const PV = '<svg viewBox="0 0 220 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g transform="translate(34 26)"><rect width="30" height="30" rx="8" fill="#4f46e5"/><rect x="34" width="30" height="30" rx="15" fill="#06b6d4"/><rect y="34" width="30" height="30" rx="15" fill="#f59e0b"/><g transform="translate(49 49) rotate(45)"><rect x="-11" y="-11" width="22" height="22" rx="5" fill="#111827"/></g></g><g fill="#1f2937"><rect x="108" y="38" width="76" height="10" rx="5"/><rect x="108" y="56" width="52" height="7" rx="3.5" fill="#94a3b8"/><rect x="108" y="72" width="64" height="7" rx="3.5" fill="#cbd5e1"/></g></svg>';
  const logoGrid = () => {
    const opt = (act, ico, t, d) => '<button type="button" class="ss-opt" data-ss="' + act + '"><span class="ss-ico" aria-hidden="true">' + ico + '</span><b>' + esc2(t) + '</b><span class="d">' + esc2(d) + '</span></button>';
    return '<button type="button" class="ss-opt ss-rec" data-ss="lgnew"><span class="ss-badge">Baru</span><div class="ss-prev lg-pv">' + PV + '</div><b>Rancang logo &amp; brand kit</b><span class="d">Isi brief singkat → 12 konsep logo → palet, tipografi, mockup 3D fotorealistis, dan paket ekspor lengkap (SVG, PNG, PDF, favicon, media sosial).</span><span class="ss-go">Mulai merancang →</span></button>' +
      opt('lgex0', '🚚', 'Coba contoh: ' + LG.EXAMPLES[0][0], 'Logistik & gudang — lihat hasil lengkapnya dengan satu klik.') + opt('lgex1', '☕', 'Coba contoh: ' + LG.EXAMPLES[1][0], 'Kuliner — hangat dan ramah.') + opt('file', '📂', 'Buka file proyek', 'Lanjutkan dari file .json hasil simpan sebelumnya.');
  };
  const fixMeta = root => {                                        // "N elemen" tidak berarti untuk proyek logo
    try {
      const idx = plIndex(); root.querySelectorAll('.lp-meta').forEach(m => { if (/^Logo\b/.test(m.textContent)) m.textContent = m.textContent.replace(/\d+ elemen/, 'brand kit'); });
      root.querySelectorAll('.ss-rc').forEach(c => { const e = idx.find(x => x.id === c.dataset.rid); if (e && e.mode === 'logo') { const s = c.querySelector('small'); if (s) s.textContent = s.textContent.replace(/\d+ elemen/, 'brand kit'); } });
    } catch (e) { }
  };
  { const _prs = plRenderStart; plRenderStart = function () {
    const real = PL.startMode;
    if (real === 'logo') { PL.startMode = 'flow'; try { _prs(); } finally { PL.startMode = real; } const g = $1('#ssBody .ss-grid'); if (g) g.innerHTML = logoGrid(); }
    else _prs();
    const row = $1('#ssBody .ss-modes'); if (row && !row.querySelector('[data-ssm="logo"]')) row.insertAdjacentHTML('beforeend', '<button type="button" class="ss-mode" data-ssm="logo" aria-pressed="false">Logo</button>');
    if (row) row.querySelectorAll('.ss-mode').forEach(b => { const on = b.dataset.ssm === real; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    const sub = $1('#startScreen .ss-sub'); void sub; fixMeta(_gid('ssBody') || document);
  }; }
  { const _rl = plRenderLib; plRenderLib = function () { const r = _rl.apply(this, arguments); fixMeta(_gid('lpGrid') || document); return r; }; }
  { const _psa = plStartAction; plStartAction = function (act) {
    if (act === 'lgnew') { plNewProject('logo'); return; }
    if (/^lgex\d$/.test(act)) { const x = LG.EXAMPLES[+act.slice(4)]; if (!x) return; if (!plNewProject('logo')) return; const d = LG.D(); Object.assign(d.br, { name: x[0], tagline: x[1], industry: x[2], mood: x[3].slice() }); LG.render(); LG.doGen(); return; }
    return _psa.apply(this, arguments);
  }; }
  { const _prf = plReadFile; plReadFile = function (f) {
    if (f && (PL.startOpen ? PL.startMode : state.mode) === 'logo' && !/\.json$/i.test(f.name || '') && f.type !== 'application/json') { toast('Di mode Logo, hanya file proyek .json yang bisa dibuka.', '⚠'); return; }
    return _prf.apply(this, arguments);
  }; }
  /* ---- 7. ekspor: arahkan ke langkah Ekspor di Studio ---- */
  const goExport = () => { const d = LG.D(); if (!d.sel) { toast('Pilih konsep logo dulu — baru bisa diekspor.', 'ℹ'); return; } flush(); LG.go('export'); };
  document.addEventListener('click', e => {
    if (!LG.isLogo()) return; const t = e.target && e.target.closest ? e.target.closest('#exportBtn,#undoBtn,#redoBtn') : null; if (!t) return;
    if (t.id === 'exportBtn') { e.preventDefault(); e.stopImmediatePropagation(); goExport(); } else flush();
  }, true);
  { const mx = _gid('mExport'); if (mx) new MutationObserver(() => { if (LG.isLogo() && mx.classList.contains('show')) { mx.classList.remove('show'); goExport(); } }).observe(mx, { attributes: true, attributeFilter: ['class'] }); }
  /* ---- 8. pintasan kanvas dimatikan di mode Logo (agar penanda proyek tidak terhapus) ---- */
  window.addEventListener('keydown', e => {
    if (!LG.isLogo()) return; const t = e.target, tag = t && t.tagName; if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
    const k = String(e.key || '').toLowerCase(); if ((e.ctrlKey || e.metaKey) && (k === 'z' || k === 'y' || k === 's')) { flush(); return; }
    if (k === 'escape' || k === 'tab' || k === 'enter' || k === ' ') return; e.stopImmediatePropagation();
  }, true);
  window.addEventListener('resize', () => { if (LG.isLogo()) LG.fitTop(); });
  /* ---- 9. muat awal: proyek logo dari salinan kerja (ditahan skrip awal agar tidak tertimpa) ---- */
  const rel = () => { try { if (window.__lgRel) window.__lgRel(); } catch (e) { } window.__lgHold = null; document.documentElement.classList.remove('lg-hold'); };
  LG.boot = () => {
    const raw = window.__lgHold;
    if (raw) {
      const viewer = !!(typeof SD !== 'undefined' && SD && SD.viewer); rel();
      if (!viewer) { try { const j = JSON.parse(raw), data = sanitizeProjectData(j); if (data.mode === 'logo') { PL.autoAt = j && j.savedAt ? new Date(j.savedAt) : null; plApply(data, data.project.id || state.project.id); } } catch (e) { try { console.warn('[logo] gagal memulihkan salinan kerja', e); } catch (x) { } } }
    }
    if (LG.isLogo()) render(); else if (PL.startOpen) { try { plRenderStart(); } catch (e) { } }
    window.__lgReady = 1;
  };
  LG.boot();
})();
