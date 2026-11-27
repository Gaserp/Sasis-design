/* ================= Mesin 3D realistis (three.js r149, PBR + akumulasi) ================= */
const G3 = LG.T3 = { SCENES: [], v: 1 };
G3.SRC = [['https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js', 'sha384-RRHfJ6w1mTlKUBMYT/hvnRiOzEB/vyRV3DrQOseb6oYfvaZSfdd0byS4bHps0k2R'], ['https://unpkg.com/three@0.149.0/build/three.min.js', 'sha384-RRHfJ6w1mTlKUBMYT/hvnRiOzEB/vyRV3DrQOseb6oYfvaZSfdd0byS4bHps0k2R']];
G3.supported = () => { try { const c = document.createElement('canvas'); return !!c.getContext('webgl2'); } catch (e) { return false; } };
G3._p = null;
G3.load = () => G3._p || (G3._p = (typeof THREE !== 'undefined' ? Promise.resolve() : LG.loadScript(LG.cfg().threeUrl ? [[LG.cfg().threeUrl]] : (location.protocol.startsWith('http') && !LG.cfg().noLocal ? [['/vendor/three.min.js', G3.SRC[0][1]]].concat(G3.SRC) : G3.SRC), () => typeof THREE !== 'undefined')).then(() => { THREE.ColorManagement.legacyMode = false; return THREE; }).catch(e => { G3._p = null; throw e; }));

/* ---------- noise & tekstur prosedural (di-cache) ---------- */
G3.noise = (w, h, cell, oct, seed) => {                      // value noise tileable, hasil Float32 [0,1]
  const r = LG.rng(seed || 1), out = new Float32Array(w * h); let amp = 1, tot = 0;
  for (let o = 0; o < oct; o++) {
    const gw = Math.max(1, Math.round(w / cell)), gh = Math.max(1, Math.round(h / cell)), g = new Float32Array(gw * gh); for (let i = 0; i < g.length; i++) g[i] = r();
    const sm = t => t * t * (3 - 2 * t);
    for (let y = 0; y < h; y++) { const fy = y / h * gh, y0 = Math.floor(fy), ty = sm(fy - y0), Y0 = y0 % gh, Y1 = (y0 + 1) % gh; for (let x = 0; x < w; x++) { const fx = x / w * gw, x0 = Math.floor(fx), tx = sm(fx - x0), X0 = x0 % gw, X1 = (x0 + 1) % gw; const a = g[Y0 * gw + X0], b = g[Y0 * gw + X1], c = g[Y1 * gw + X0], d = g[Y1 * gw + X1]; out[y * w + x] += amp * (a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty); } }
    tot += amp; amp *= 0.5; cell = Math.max(1, cell / 2);
  }
  for (let i = 0; i < out.length; i++) out[i] /= tot; return out;
};
G3._tc = {};
G3.cache = (k, f) => G3._tc[k] || (G3._tc[k] = f());
G3.cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
G3.gray = (arr, w, h, lo, hi) => { const c = G3.cv(w, h), x = c.getContext('2d'), im = x.createImageData(w, h); for (let i = 0; i < arr.length; i++) { const v = Math.max(0, Math.min(255, ((arr[i] - lo) / (hi - lo)) * 255)); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } x.putImageData(im, 0, 0); return c; };
/* ubin tekstur ke kanvas ukuran W x H (r149: semua peta satu material berbagi transformasi UV) */
G3.tiled = (src, W, H, nx, ny) => { const c = G3.cv(W, H), x = c.getContext('2d'); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) x.drawImage(src, i * W / nx, j * H / ny, W / nx + 1, H / ny + 1); return c; };
/* serat kertas halus (bump) */
G3.paperBump = () => G3.cache('paper', () => { const a = G3.noise(256, 256, 3, 3, 11), b = G3.noise(256, 256, 1, 1, 12); for (let i = 0; i < a.length; i++) a[i] = a[i] * 0.6 + b[i] * 0.4; return G3.gray(a, 256, 256, 0.25, 0.75); });
/* kardus kraft: warna + serat */
G3.kraft = () => G3.cache('kraft', () => {
  const S = 512, c = G3.cv(S, S), x = c.getContext('2d'), r = LG.rng(5); const n = G3.noise(S, S, 48, 3, 3), n2 = G3.noise(S, S, 2, 2, 4), im = x.createImageData(S, S);
  for (let i = 0; i < n.length; i++) { const v = (n[i] - 0.5) * 0.12 + (n2[i] - 0.5) * 0.16; im.data[i * 4] = 178 + v * 150; im.data[i * 4 + 1] = 141 + v * 135; im.data[i * 4 + 2] = 101 + v * 110; im.data[i * 4 + 3] = 255; } x.putImageData(im, 0, 0);
  for (let i = 0; i < 3400; i++) { const px = r() * S, py = r() * S, l = 4 + r() * 22, a = (r() - 0.5) * 0.5 + (r() < 0.5 ? 0 : Math.PI / 2); x.strokeStyle = r() < 0.55 ? 'rgba(92,64,38,' + (0.05 + r() * 0.1) + ')' : 'rgba(226,194,152,' + (0.06 + r() * 0.11) + ')'; x.lineWidth = 0.5 + r() * 0.8; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
  for (let i = 0; i < 900; i++) { x.fillStyle = 'rgba(70,48,28,' + (0.12 + r() * 0.22) + ')'; x.fillRect(r() * S, r() * S, 0.8 + r() * 1.4, 0.8 + r() * 1.4); }
  return c;
});
G3.kraftBump = () => G3.cache('kraftB', () => { const a = G3.noise(256, 256, 4, 4, 21), b = G3.noise(256, 256, 1, 1, 22); for (let i = 0; i < a.length; i++) a[i] = a[i] * 0.7 + b[i] * 0.3; return G3.gray(a, 256, 256, 0.2, 0.8); });
/* anyaman kain */
G3.weave = (period) => G3.cache('weave' + period, () => {
  const S = 256, p = period || 8, a = new Float32Array(S * S), nz = G3.noise(S, S, 6, 2, 31);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = (x % p) / p, v = (y % p) / p, cx = Math.sin(u * Math.PI), cy = Math.sin(v * Math.PI), over = (((x / p) | 0) + ((y / p) | 0)) % 2; const h = over ? cx * (0.55 + 0.45 * cy * 0.5) : cy * (0.55 + 0.45 * cx * 0.5); a[y * S + x] = h * 0.8 + nz[y * S + x] * 0.35; }
  return G3.gray(a, S, S, 0.1, 1.05);
});
G3.cloth = (hex) => { const S = 256, c = G3.cv(S, S), x = c.getContext('2d'), w = G3.noise(S, S, 3, 3, 41), im = x.createImageData(S, S), rgb = LG.rgb(hex); for (let i = 0; i < w.length; i++) { const v = 0.95 + (w[i] - 0.5) * 0.09; im.data[i * 4] = rgb[0] * v; im.data[i * 4 + 1] = rgb[1] * v; im.data[i * 4 + 2] = rgb[2] * v; im.data[i * 4 + 3] = 255; } x.putImageData(im, 0, 0); return c; };
/* plester / beton */
G3.plaster = () => G3.cache('plaster', () => { const S = 512, a = G3.noise(S, S, 64, 5, 51), b = G3.noise(S, S, 3, 2, 52); for (let i = 0; i < a.length; i++) a[i] = a[i] * 0.75 + b[i] * 0.25; return G3.gray(a, S, S, 0.2, 0.8); });
/* butiran kulit */
G3.leather = () => G3.cache('leather', () => { const S = 256, a = new Float32Array(S * S), r = LG.rng(61), pts = []; const n = 900; for (let i = 0; i < n; i++) pts.push([r() * S, r() * S]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let d1 = 1e9, d2 = 1e9; for (const p of pts) { let dx = Math.abs(p[0] - x), dy = Math.abs(p[1] - y); if (dx > S / 2) dx = S - dx; if (dy > S / 2) dy = S - dy; const d = dx * dx + dy * dy; if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; } a[y * S + x] = Math.min(1, (Math.sqrt(d2) - Math.sqrt(d1)) / 3.2); }
  return G3.gray(a, S, S, 0, 1); });
G3.wood = (a, b) => G3.cache('wood' + a + b, () => { const W = 512, H = 512, c = G3.cv(W, H), x = c.getContext('2d'), n = G3.noise(W, H, 128, 4, 71), n2 = G3.noise(W, H, 6, 2, 72), im = x.createImageData(W, H), A = LG.rgb(a), B = LG.rgb(b); for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) { const i = yy * W + xx, g = Math.sin((yy * 0.09 + n[i] * 22) + n2[i] * 2) * 0.5 + 0.5, t = Math.pow(g, 1.6) * 0.8 + n2[i] * 0.2; im.data[i * 4] = A[0] + (B[0] - A[0]) * t; im.data[i * 4 + 1] = A[1] + (B[1] - A[1]) * t; im.data[i * 4 + 2] = A[2] + (B[2] - A[2]) * t; im.data[i * 4 + 3] = 255; } x.putImageData(im, 0, 0); return c; });

/* ---------- gambar teks / logo ke canvas ---------- */
G3.pathOf = cm => new Path2D(LG.pstr(cm, 2));
G3.txt = (ctx, font, str, x, y, size, col, o) => { o = o || {}; const T = LG.text(font, str, size, { track: o.track || 0 }); let dx = x; if (o.align === 'center') dx = x - T.w / 2; else if (o.align === 'right') dx = x - T.w; ctx.save(); ctx.translate(dx, y); ctx.fillStyle = col; ctx.globalAlpha = o.alpha == null ? 1 : o.alpha; ctx.fill(G3.pathOf(T.cm)); ctx.restore(); return T.w; };
/* kanvas logo transparan; kind: scene dari LG.lock/mark/... */
G3.art = (sc, w, h, o) => LG.toCanvas(sc, w, h, Object.assign({ pad: 0 }, o || {}));
G3.mask = (sc, w, h, pad) => { const c = LG.toCanvas(sc, w, h, { v: 'light', pad: pad || 0 }), x = c.getContext('2d'); x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#000'; x.fillRect(0, 0, w, h); return c; };

/* ---------- geometri ---------- */
G3.rbox = (T, w, h, d, r, k) => {                           // kotak membulat; 6 grup (+x,-x,+y,-y,+z,-z); UV planar per sisi
  k = k || 3; r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4); const H = [w / 2, h / 2, d / 2];
  const ax = a => { const c = [-H[a]]; for (let i = 1; i <= k; i++) c.push(-H[a] + r * (1 - Math.cos(i / k * Math.PI / 2))); for (let i = k - 1; i >= 1; i--) c.push(H[a] - r * (1 - Math.cos(i / k * Math.PI / 2))); c.push(H[a]); return Array.from(new Set(c.map(v => +v.toFixed(6)))).sort((p, q) => p - q); };
  const AX = [ax(0), ax(1), ax(2)];
  const faces = [{ n: 0, s: 1, u: 2, us: -1, v: 1, vs: 1 }, { n: 0, s: -1, u: 2, us: 1, v: 1, vs: 1 }, { n: 1, s: 1, u: 0, us: 1, v: 2, vs: -1 }, { n: 1, s: -1, u: 0, us: 1, v: 2, vs: 1 }, { n: 2, s: 1, u: 0, us: 1, v: 1, vs: 1 }, { n: 2, s: -1, u: 0, us: -1, v: 1, vs: 1 }];
  const pos = [], nor = [], uv = [], idx = [], groups = []; let base = 0;
  faces.forEach((f, fi) => {
    const U = AX[f.u], V = AX[f.v], start = idx.length;
    for (let j = 0; j < V.length; j++) for (let i = 0; i < U.length; i++) {
      const p = [0, 0, 0]; p[f.n] = f.s * H[f.n]; p[f.u] = U[i]; p[f.v] = V[j];
      const c = p.map((v, a) => Math.max(-(H[a] - r), Math.min(H[a] - r, v))), d = [p[0] - c[0], p[1] - c[1], p[2] - c[2]], L = Math.hypot(d[0], d[1], d[2]);
      const n = L > 1e-9 ? [d[0] / L, d[1] / L, d[2] / L] : [f.n === 0 ? f.s : 0, f.n === 1 ? f.s : 0, f.n === 2 ? f.s : 0];
      pos.push(c[0] + n[0] * r, c[1] + n[1] * r, c[2] + n[2] * r); nor.push(n[0], n[1], n[2]);
      const uu = (U[i] + H[f.u]) / (2 * H[f.u]), vv = (V[j] + H[f.v]) / (2 * H[f.v]); uv.push(f.us > 0 ? uu : 1 - uu, f.vs > 0 ? vv : 1 - vv);
    }
    const nu = U.length, eu = [0, 0, 0], ev = [0, 0, 0]; eu[f.u] = 1; ev[f.v] = 1; const cr = [ev[1] * eu[2] - ev[2] * eu[1], ev[2] * eu[0] - ev[0] * eu[2], ev[0] * eu[1] - ev[1] * eu[0]], ccw = cr[f.n] * f.s > 0; for (let j = 0; j < V.length - 1; j++) for (let i = 0; i < nu - 1; i++) { const a = base + j * nu + i, b = a + 1, c = a + nu, d = c + 1; if (ccw) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
    groups.push([start, idx.length - start, fi]); base += U.length * V.length;
  });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); groups.forEach(q => g.addGroup(q[0], q[1], q[2])); return g;
};
G3.lathe = (T, pts, seg) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg || 96);
/* profil lengkung halus dari titik kendali (Catmull-Rom -> polyline) */
G3.curve2 = (T, pts, n) => new T.SplineCurve(pts.map(p => new T.Vector2(p[0], p[1]))).getPoints(n || 40).map(v => [v.x, v.y]);
/* cyclorama: lantai + lengkung + dinding */
G3.cyc = (T, W, zf, zb, R, H) => {
  const prof = []; for (let z = zf; z >= -zb; z -= (zf + zb) / 14) prof.push([z, 0]); for (let t = 0; t <= 90; t += 6) { const a = t * Math.PI / 180; prof.push([-zb - R * Math.sin(a), R - R * Math.cos(a)]); } prof.push([-zb - R, H]);
  const pos = [], nor = [], uv = [], idx = []; let len = 0;
  prof.forEach((p, i) => { if (i) len += Math.hypot(p[0] - prof[i - 1][0], p[1] - prof[i - 1][1]); const a = prof[Math.max(0, i - 1)], b = prof[Math.min(prof.length - 1, i + 1)], tz = b[0] - a[0], ty = b[1] - a[1], L = Math.hypot(tz, ty) || 1; for (const x of [-W / 2, W / 2]) { pos.push(x, p[1], p[0]); nor.push(0, -tz / L, ty / L); uv.push(x / 60, len / 60); } });
  for (let i = 0; i < prof.length - 1; i++) { const a = i * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, b, c, b, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
};
/* silinder dekal melengkung (u sepanjang busur) */
G3.cylDecal = (T, rt, rb, h, arc, mid) => new T.CylinderGeometry(rt, rb, h, 72, 1, true, (mid - arc / 2) * Math.PI / 180, arc * Math.PI / 180);

/* ---------- material ---------- */
G3.M = {
  tex: (T, c, o) => { o = o || {}; const t = new T.CanvasTexture(c); t.encoding = o.lin ? T.LinearEncoding : T.sRGBEncoding; t.anisotropy = 8; if (o.rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(o.rep[0], o.rep[1]); } t.needsUpdate = true; return t; },
  paper: (T, col, o) => { o = o || {}; return new T.MeshPhysicalMaterial({ color: col, roughness: o.rough == null ? 0.88 : o.rough, metalness: 0, bumpMap: G3.M.tex(T, G3.paperBump(), { lin: 1, rep: o.rep || [6, 6] }), bumpScale: o.bump == null ? 0.18 : o.bump, map: o.map || null, sheen: 0.15, sheenRoughness: 0.9, sheenColor: new T.Color(1, 1, 1), envMapIntensity: o.env == null ? 0.9 : o.env }); },
  coated: (T, col, o) => { o = o || {}; return new T.MeshPhysicalMaterial({ color: col, roughness: o.rough == null ? 0.42 : o.rough, metalness: 0, clearcoat: o.cc == null ? 0.35 : o.cc, clearcoatRoughness: 0.28, map: o.map || null, bumpMap: o.bump ? G3.M.tex(T, G3.paperBump(), { lin: 1, rep: [4, 4] }) : null, bumpScale: 0.05, envMapIntensity: 1 }); },
  ceramic: (T, col, o) => new T.MeshPhysicalMaterial(Object.assign({ color: col, roughness: 0.1, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04, ior: 1.5, specularIntensity: 1, envMapIntensity: 1.15 }, o || {})),
  plastic: (T, col, o) => { o = o || {}; return new T.MeshPhysicalMaterial({ color: col, roughness: o.rough == null ? 0.4 : o.rough, metalness: 0, clearcoat: o.cc == null ? 0.3 : o.cc, clearcoatRoughness: 0.3, map: o.map || null, envMapIntensity: 1 }); },
  metal: (T, col, o) => { o = o || {}; return new T.MeshPhysicalMaterial({ color: col, metalness: 1, roughness: o.rough == null ? 0.28 : o.rough, clearcoat: o.cc || 0, envMapIntensity: o.env == null ? 1.25 : o.env, map: o.map || null, roughnessMap: o.roughMap || null }); },
  fabric: (T, col, o) => { o = o || {}; return new T.MeshPhysicalMaterial({ color: 0xffffff, map: o.map || G3.M.tex(T, G3.cloth(col), { rep: [6, 6] }), roughness: 0.94, metalness: 0, bumpMap: G3.M.tex(T, G3.weave(o.period || 6), { lin: 1, rep: o.rep || [10, 10] }), bumpScale: o.bump == null ? 0.5 : o.bump, sheen: 1, sheenRoughness: 0.55, sheenColor: new T.Color(col).lerp(new T.Color(1, 1, 1), 0.45), envMapIntensity: 0.75 }); },
  glass: (T, o) => new T.MeshPhysicalMaterial(Object.assign({ color: 0xffffff, roughness: 0.02, metalness: 0, transparent: true, opacity: 0.1, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.6, depthWrite: false }, o || {})),
  screen: (T, c) => new T.MeshBasicMaterial({ map: G3.M.tex(T, c), toneMapped: true })
};

/* ---------- Studio: renderer, lingkungan, akumulasi, komposit ---------- */
const _halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
const _vogel = (i, n) => { const r = Math.sqrt((i + 0.5) / n), t = i * 2.399963229728653; return [r * Math.cos(t), r * Math.sin(t)]; };
G3.Studio = class {
  constructor(canvas, o) {
    const T = this.T = THREE; this.o = o || {}; this.cv = canvas || document.createElement('canvas');
    this.r = new T.WebGLRenderer({ canvas: this.cv, antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = T.PCFShadowMap; this.r.outputEncoding = T.sRGBEncoding; this.r.setPixelRatio(1);
    const gl = this.r.getContext(); this.fl = !!gl.getExtension('EXT_color_buffer_float'); this.hf = !!gl.getExtension('EXT_color_buffer_half_float') || this.fl;
    this.qs = new T.Scene(); this.qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.qm = new T.Mesh(new T.PlaneGeometry(2, 2)); this.qs.add(this.qm);
    const vs = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
    this.accM = new T.ShaderMaterial({ uniforms: { tA: { value: null }, tN: { value: null }, w: { value: 1 } }, vertexShader: vs, fragmentShader: 'uniform sampler2D tA,tN; uniform float w; varying vec2 vUv; void main(){ gl_FragColor = vec4(mix(texture2D(tA,vUv).rgb, texture2D(tN,vUv).rgb, w), 1.); }', depthTest: false, depthWrite: false });
    this.cmpM = new T.ShaderMaterial({ uniforms: { t: { value: null }, ex: { value: 1 }, vig: { value: 0.16 }, gr: { value: 1.4 }, sd: { value: 0 }, res: { value: new T.Vector2(1, 1) }, sat: { value: 1.06 }, ct: { value: 1.06 } }, vertexShader: vs, fragmentShader: `uniform sampler2D t; uniform float ex,vig,gr,sd,sat,ct; uniform vec2 res; varying vec2 vUv;
      vec3 aces(vec3 x){ const float a=2.51,b=0.03,c=2.43,d=0.59,e=0.14; return clamp((x*(a*x+b))/(x*(c*x+d)+e),0.,1.); }
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec3 c = texture2D(t,vUv).rgb*ex; c = aces(c); float l = dot(c, vec3(.2126,.7152,.0722)); c = mix(vec3(l), c, sat); c = (c-0.5)*ct+0.5; vec2 q = vUv-0.5; q.x *= res.x/res.y; float v = 1.0 - vig*smoothstep(0.18, 0.95, dot(q,q)*1.6); c *= v; c = max(c, 0.);
        c = mix(c*12.92, 1.055*pow(c, vec3(1./2.4))-0.055, step(0.0031308, c)); c += (h(vUv*res+sd)-0.5)*gr/255.; gl_FragColor = vec4(c,1.); }`, depthTest: false, depthWrite: false });
    this.tg = null; this.n = 0; this.W = 0; this.H = 0; this.mk();
  }
  mk() {
    const T = this.T, p = new T.PMREMGenerator(this.r), es = new T.Scene(), B = (w, h, x, y, z, rx, ry, c) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color().setRGB(c[0], c[1], c[2]), side: T.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); es.add(m); };
    const room = new T.Mesh(new T.BoxGeometry(60, 40, 60), new T.MeshBasicMaterial({ color: new T.Color().setRGB(0.2, 0.2, 0.215), side: T.BackSide })); es.add(room);
    const floor = new T.Mesh(new T.PlaneGeometry(60, 60), new T.MeshBasicMaterial({ color: new T.Color().setRGB(0.42, 0.405, 0.385), side: T.DoubleSide })); floor.rotation.x = -Math.PI / 2; floor.position.y = -15; es.add(floor);
    B(14, 14, 0, 19, 0, Math.PI / 2, 0, [7, 7, 7]); B(36, 36, 0, 19.4, 0, Math.PI / 2, 0, [1.5, 1.5, 1.5]); B(4, 18, -29, 3, 4, 0, Math.PI / 2, [6, 6, 6]); B(4, 18, 29, 3, 4, 0, Math.PI / 2, [2.4, 2.55, 3]); B(44, 30, 0, 15, -29, 0, 0, [1.9, 1.8, 1.7]); B(12, 8, 0, 4, 29, 0, 0, [1.3, 1.3, 1.4]);
    this.env = p.fromScene(es, 0.035).texture; p.dispose();
  }
  size(w, h) {
    const T = this.T; if (w === this.W && h === this.H && this.tg) return; this.W = w; this.H = h; this.r.setSize(w, h, false);
    if (this.tg) this.tg.forEach(t => t.dispose());
    const ft = this.fl ? T.FloatType : T.HalfFloatType, base = { minFilter: T.NearestFilter, magFilter: T.NearestFilter, format: T.RGBAFormat, depthBuffer: false };
    this.tg = [new T.WebGLRenderTarget(w, h, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, type: T.HalfFloatType, depthBuffer: true, samples: this.o.msaa === 0 ? 0 : 4 }), new T.WebGLRenderTarget(w, h, Object.assign({ type: ft }, base)), new T.WebGLRenderTarget(w, h, Object.assign({ type: ft }, base))];
    this.cmpM.uniforms.res.value.set(w, h); this.n = 0;
  }
  /* sesuaikan rig: env, lampu, bayangan */
  prep(rig) { rig.scene.environment = this.env; this.r.toneMapping = this.T.NoToneMapping; if (rig.setAspect && Math.abs((rig.aspect || 0) - this.W / this.H) > 1e-3) rig.setAspect(this.W / this.H); }
  reset() { this.n = 0; }
  /* satu sampel akumulasi. opts.jit=false -> tanpa jitter (pratinjau interaktif) */
  step(rig, jit) {
    const T = this.T, i = this.n, N = rig.N || 64, cam = rig.cam, sc = rig.scene, r = this.r; jit = jit !== false;
    const hx = jit ? _halton(i + 1, 2) - 0.5 : 0, hy = jit ? _halton(i + 1, 3) - 0.5 : 0, d = jit ? _vogel(i, 64) : [0, 0];
    // kamera
    const t = rig.target, base = rig.camPos.clone(), fw = new T.Vector3().subVectors(t, base).normalize(), rt = new T.Vector3().crossVectors(fw, new T.Vector3(0, 1, 0)).normalize(), up = new T.Vector3().crossVectors(rt, fw).normalize();
    const ap = jit ? (rig.dof || 0) * (rig.orbit ? rig.orbit.dist / 30 : 1) : 0; cam.position.copy(base).addScaledVector(rt, d[0] * ap).addScaledVector(up, d[1] * ap); cam.lookAt(t);
    cam.setViewOffset(this.W, this.H, hx, hy, this.W, this.H); cam.updateProjectionMatrix();
    // lampu utama: jitter sudut -> penumbra lembut
    const kd = jit ? _vogel((i * 7) % 64, 64) : [0, 0], L = rig.key; if (L) { const az = (rig.keyAz + kd[0] * rig.keyRad) * Math.PI / 180, el = (rig.keyEl + kd[1] * rig.keyRad) * Math.PI / 180, dist = 220; L.position.set(t.x + dist * Math.cos(el) * Math.sin(az), t.y + dist * Math.sin(el), t.z + dist * Math.cos(el) * Math.cos(az)); L.target.position.copy(t); L.target.updateMatrixWorld(); }
    if (rig.sky) { const q = (i * 11 + 5) % 64, y0 = rig.skyMin == null ? 0.2 : rig.skyMin, y = y0 + (1 - y0) * (q + 0.5) / 64, rr = Math.sqrt(1 - y * y), ph = q * 2.399963229728653 + i * 0.7; rig.sky.position.set(t.x + 200 * rr * Math.cos(ph), t.y + 200 * y, t.z + 200 * rr * Math.sin(ph)); rig.sky.target.position.copy(t); rig.sky.target.updateMatrixWorld(); }
    r.setRenderTarget(this.tg[0]); r.setClearColor(rig.bgc || 0x000000, 1); r.clear(); r.render(sc, cam); r.setRenderTarget(null);
    // akumulasi ping-pong (tg[1] <-> tg[2])
    const w = 1 / (i + 1), src = this.tg[1 + (i % 2)], dst = this.tg[1 + ((i + 1) % 2)];
    this.qm.material = this.accM; this.accM.uniforms.tA.value = src.texture; this.accM.uniforms.tN.value = this.tg[0].texture; this.accM.uniforms.w.value = i === 0 ? 1 : w; r.setRenderTarget(dst); r.render(this.qs, this.qc); r.setRenderTarget(null);
    this.n = i + 1; this.cur = dst; cam.clearViewOffset(); return this.n;
  }
  present(rig) { const r = this.r, u = this.cmpM.uniforms; u.t.value = this.cur.texture; u.ex.value = rig.exposure || 1; u.vig.value = rig.vig == null ? 0.16 : rig.vig; u.sd.value = (this.n * 7.31) % 97; this.qm.material = this.cmpM; r.setRenderTarget(null); r.render(this.qs, this.qc); }
  /* render penuh N sampel; mengembalikan canvas */
  async full(rig, w, h, N, prog) { this.size(w, h); this.prep(rig); this.reset(); rig.N = N; for (let i = 0; i < N; i++) { this.step(rig, true); if (prog && (i % 4 === 3 || i === N - 1)) { prog((i + 1) / N); await new Promise(r => setTimeout(r, 0)); } } this.present(rig); return this.cv; }
  dispose() { try { this.tg && this.tg.forEach(t => t.dispose()); this.env && this.env.dispose && this.env.dispose(); this.r.dispose(); this.r.forceContextLoss && this.r.forceContextLoss(); } catch (e) { } }
};
