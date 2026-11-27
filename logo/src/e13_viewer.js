/* ================= Viewer 3D interaktif, ekspor PNG, thumbnail ================= */
G3.disposeRig = rig => { try { rig.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; ms.forEach(m => { for (const k in m) { const v = m[k]; if (v && v.isTexture) v.dispose(); } m.dispose(); }); }); } catch (e) { } };
LG.Viewer = class {
  constructor(host, o) {
    this.host = host; this.o = o || {}; this.N = this.o.N || 40; this.cv = document.createElement('canvas'); this.cv.style.cssText = 'width:100%;height:100%;display:block;touch-action:none;cursor:grab;outline:0';
    this.cv.tabIndex = 0; host.appendChild(this.cv); this.W = 0; this.H = 0; this.rig = null; this.lastMove = 0; this.dirty = true; this.running = false; this.alive = false; this.done = false; this.bind();
  }
  async init(A) { await G3.load(); this.st = new G3.Studio(this.cv, {}); this.A = A; this.alive = true; this.cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; }); this.cv.addEventListener('webglcontextrestored', () => { this.lost = false; if (this.def) this.setScene(this.def.id, this.vars); }); return this; }
  setAssets(A) { this.A = A; if (this.def) { const ob = this.rig && Object.assign({}, this.rig.orbit); this.setScene(this.def.id, this.vars); if (ob) this.rig.setOrbit(ob.az, ob.el, ob.dist); } }
  setScene(id, vars) { const def = G3.sceneById(id); if (!def || !this.alive) return; if (this.rig) G3.disposeRig(this.rig); this.def = def; this.vars = Object.assign(G3.defaults(def), vars || {}); this.rig = G3.make(THREE, def, this.A, this.vars); if (this.W) this.rig.setAspect(this.W / this.H); this.invalidate(); }
  setVar(k, v) { const ob = this.rig && Object.assign({}, this.rig.orbit); this.vars[k] = v; this.setScene(this.def.id, this.vars); if (ob) this.rig.setOrbit(ob.az, ob.el, ob.dist); }
  resetCam() { if (!this.rig) return; const c = this.def.cam; this.rig.setOrbit(c.az, c.el, c.dist); this.touch(); }
  orbit() { return this.rig ? Object.assign({}, this.rig.orbit) : null; }
  progress(p) { if (this.onProgress) this.onProgress(p); }
  touch() { this.lastMove = performance.now(); this.done = false; this.dirty = true; this.invalidate(); }
  invalidate() { this.dirty = true; this.done = false; if (!this.running && this.alive) { this.running = true; this.raf = requestAnimationFrame(() => this.loop()); } }
  loop() {
    if (!this.alive || this.lost) { this.running = false; return; } const st = this.st, rig = this.rig; if (!rig) { this.running = false; return; }
    const r = this.host.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, this.o.dpr || 1.5), w = Math.max(160, Math.round(r.width * dpr)), h = Math.max(120, Math.round(r.height * dpr));
    if (w !== this.W || h !== this.H) { this.W = w; this.H = h; st.size(w, h); rig.setAspect(w / h); this.dirty = true; }
    const moving = performance.now() - this.lastMove < 140;
    if (this.dirty) { st.prep(rig); st.reset(); this.dirty = false; this.done = false; }
    if (moving) { st.reset(); st.step(rig, false); st.present(rig); this.progress(0); }
    else if (!this.done) { const t0 = performance.now(); let k = 0; do { st.step(rig, true); k++; } while (performance.now() - t0 < 12 && st.n < this.N && k < 4); st.present(rig); this.progress(st.n / this.N); if (st.n >= this.N) { this.done = true; this.progress(1); } }
    if (this.done && !moving) { this.running = false; return; }
    this.raf = requestAnimationFrame(() => this.loop());
  }
  bind() {
    const cv = this.cv, P = new Map(); this.lastMove = 0;
    cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch (x) { } P.set(e.pointerId, [e.clientX, e.clientY]); cv.style.cursor = 'grabbing'; });
    const up = e => { P.delete(e.pointerId); if (!P.size) cv.style.cursor = 'grab'; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointermove', e => {
      if (!P.has(e.pointerId) || !this.rig) return; const p = P.get(e.pointerId), ob = this.rig.orbit;
      if (P.size === 1) this.rig.setOrbit(ob.az - (e.clientX - p[0]) * 0.35, ob.el + (e.clientY - p[1]) * 0.3);
      else if (P.size === 2) { const o = Array.from(P.entries()).filter(q => q[0] !== e.pointerId)[0][1], d0 = Math.hypot(p[0] - o[0], p[1] - o[1]), d1 = Math.hypot(e.clientX - o[0], e.clientY - o[1]); if (d0 > 8 && d1 > 8) this.rig.setOrbit(null, null, ob.dist * d0 / d1); }
      P.set(e.pointerId, [e.clientX, e.clientY]); this.touch();
    });
    cv.addEventListener('wheel', e => { if (!this.rig) return; e.preventDefault(); this.rig.setOrbit(null, null, this.rig.orbit.dist * Math.exp(Math.max(-120, Math.min(120, e.deltaY)) * 0.0011)); this.touch(); }, { passive: false });
    cv.addEventListener('dblclick', () => this.resetCam());
    cv.addEventListener('keydown', e => { if (!this.rig) return; const ob = this.rig.orbit, k = e.key; if (k === 'ArrowLeft') this.rig.setOrbit(ob.az - 6); else if (k === 'ArrowRight') this.rig.setOrbit(ob.az + 6); else if (k === 'ArrowUp') this.rig.setOrbit(null, ob.el + 4); else if (k === 'ArrowDown') this.rig.setOrbit(null, ob.el - 4); else if (k === '+' || k === '=') this.rig.setOrbit(null, null, ob.dist * 0.9); else if (k === '-') this.rig.setOrbit(null, null, ob.dist * 1.1); else return; e.preventDefault(); this.touch(); });
  }
  dispose() { this.alive = false; this.running = false; try { cancelAnimationFrame(this.raf); } catch (e) { } if (this.rig) G3.disposeRig(this.rig); try { this.st && this.st.dispose(); } catch (e) { } try { this.cv.remove(); } catch (e) { } }
};
/* render resolusi tinggi (studio terpisah); mengembalikan canvas */
LG.render3D = async (A, id, vars, orbit, W, H, N, prog) => {
  await G3.load(); const cv = document.createElement('canvas'), st = new G3.Studio(cv, { msaa: 4 }), def = G3.sceneById(id), rig = G3.make(THREE, def, A, vars || {});
  if (orbit) rig.setOrbit(orbit.az, orbit.el, orbit.dist); rig.setAspect(W / H);
  try { const out = await st.full(rig, W, H, N, prog); const c2 = document.createElement('canvas'); c2.width = W; c2.height = H; c2.getContext('2d').drawImage(out, 0, 0); return c2; } finally { G3.disposeRig(rig); st.dispose(); }
};
/* thumbnail semua adegan (antrian, satu per satu) */
LG.thumbs3D = async (A, W, H, cb, ids, N, stop) => {
  await G3.load(); const st = new G3.Studio(document.createElement('canvas'), { msaa: 0 }), list = (ids || G3.SCENES.map(s => s.id));
  try { for (const id of list) { if (stop && stop()) break; const def = G3.sceneById(id); if (!def) continue; const rig = G3.make(THREE, def, A, {}); try { const out = await st.full(rig, W, H, N || 5); cb(id, out.toDataURL('image/jpeg', 0.84)); } finally { G3.disposeRig(rig); } await new Promise(r => setTimeout(r, 30)); } } finally { st.dispose(); }
};
