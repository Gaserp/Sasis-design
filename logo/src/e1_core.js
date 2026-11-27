/* ================= Sasis Logo Engine — inti ================= */
/* RNG & hash */
LG.hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
LG.rng = seed => {
  let a = (seed >>> 0) || 1;
  const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  f.int = (lo, hi) => lo + Math.floor(f() * (hi - lo + 1));
  f.range = (lo, hi) => lo + f() * (hi - lo);
  f.pick = arr => arr[Math.floor(f() * arr.length)];
  f.chance = p => f() < p;
  f.wpick = (arr, ws) => { let t = 0; for (const w of ws) t += w; let r = f() * t; for (let i = 0; i < arr.length; i++) { r -= ws[i]; if (r <= 0) return arr[i]; } return arr[arr.length - 1]; };
  f.shuffle = arr => { const o = arr.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  return f;
};

/* Warna: sRGB <-> OKLab/OKLCH */
const _c01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
const _s2l = v => v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
const _l2s = v => v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
LG.rgb = h => { h = String(h || '#000').replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h.slice(0, 6), 16) || 0; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
LG.hex = (r, g, b) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
LG.lab = h => {
  const [r, g, b] = LG.rgb(h).map(v => _s2l(v / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const _labRaw = (L, a, b) => {
  const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3), m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3), s = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
};
LG.fromLab = (L, a, b) => { const [r, g, bl] = _labRaw(L, a, b); return LG.hex(_l2s(_c01(r)) * 255, _l2s(_c01(g)) * 255, _l2s(_c01(bl)) * 255); };
LG.lch = h => { const [L, a, b] = LG.lab(h); return [L, Math.hypot(a, b), (Math.atan2(b, a) * 180 / Math.PI + 360) % 360]; };
LG.fromLch = (L, C, H) => {                                   // kurangi chroma sampai muat gamut sRGB
  L = Math.max(0, Math.min(1, L)); const hr = H * Math.PI / 180;
  const ok = c => { const [r, g, b] = _labRaw(L, c * Math.cos(hr), c * Math.sin(hr)); return r >= -0.0005 && r <= 1.0005 && g >= -0.0005 && g <= 1.0005 && b >= -0.0005 && b <= 1.0005; };
  let c = Math.max(0, C); if (!ok(c)) { let lo = 0, hi = c; for (let i = 0; i < 18; i++) { const mid = (lo + hi) / 2; if (ok(mid)) lo = mid; else hi = mid; } c = lo; }
  return LG.fromLab(L, c * Math.cos(hr), c * Math.sin(hr));
};
LG.mix = (a, b, t) => { const A = LG.lab(a), B = LG.lab(b); return LG.fromLab(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); };
LG.lum = h => { const [r, g, b] = LG.rgb(h).map(v => _s2l(v / 255)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
LG.contrast = (a, b) => { const x = LG.lum(a), y = LG.lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
LG.isDark = h => LG.lum(h) < 0.18;
LG.on = (bg, lt = '#ffffff', dk = '#101216') => LG.contrast(bg, lt) >= LG.contrast(bg, dk) ? lt : dk;
LG.tone = (h, dL, dC = 0) => { const [L, C, H] = LG.lch(h); return LG.fromLch(L + dL, C + dC, H); };      // geser terang/kroma
LG.cmyk = h => { const [r, g, b] = LG.rgb(h).map(v => v / 255), k = 1 - Math.max(r, g, b); if (k >= 1) return [0, 0, 0, 100]; return [(1 - r - k) / (1 - k), (1 - g - k) / (1 - k), (1 - b - k) / (1 - k), k].map(v => Math.round(v * 100)); };

/* Matriks afin [a,b,c,d,e,f] */
LG.I = [1, 0, 0, 1, 0, 0];
LG.mm = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
LG.mT = (x, y) => [1, 0, 0, 1, x, y];
LG.mS = (sx, sy) => [sx, 0, 0, sy == null ? sx : sy, 0, 0];
LG.mR = (deg, cx = 0, cy = 0) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [c, s, -s, c, cx - c * cx + s * cy, cy - s * cx - c * cy]; };
LG.tp = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
LG.det = m => Math.abs(m[0] * m[3] - m[1] * m[2]);

/* Path: perintah M L Q C Z saja */
LG.pstr = (cm, dp) => cm.map(c => c[0] + c.slice(1).map(v => +(+v).toFixed(dp == null ? 2 : dp)).join(' ')).join('');
LG.tr = (cm, m) => cm.map(c => { const o = [c[0]]; for (let i = 1; i < c.length; i += 2) { const p = LG.tp(m, c[i], c[i + 1]); o.push(p[0], p[1]); } return o; });
LG.rev = cm => {                                              // balik arah tiap subpath (untuk lubang non-zero)
  const subs = []; let cur = null;
  for (const c of cm) { if (c[0] === 'M') { cur = [c]; subs.push(cur); } else if (cur) cur.push(c); }
  const out = [];
  for (const s of subs) {
    const segs = s.slice(1).filter(c => c[0] !== 'Z'), closed = s.some(c => c[0] === 'Z');
    let pts = [[s[0][1], s[0][2]]]; for (const c of segs) pts.push([c[c.length - 2], c[c.length - 1]]);
    out.push(['M', pts[pts.length - 1][0], pts[pts.length - 1][1]]);
    for (let i = segs.length - 1; i >= 0; i--) {
      const c = segs[i], p0 = pts[i];
      if (c[0] === 'L') out.push(['L', p0[0], p0[1]]);
      else if (c[0] === 'Q') out.push(['Q', c[1], c[2], p0[0], p0[1]]);
      else out.push(['C', c[3], c[4], c[1], c[2], p0[0], p0[1]]);
    }
    if (closed) out.push(['Z']);
  }
  return out;
};
const _K = 0.5522847498;
LG.g = {
  rect(x, y, w, h, r) {
    r = r || 0; const R = Array.isArray(r) ? r : [r, r, r, r];
    const m = Math.min(w, h) / 2, [a, b, c, d] = R.map(v => Math.max(0, Math.min(v, m)));
    const k = v => v * (1 - _K), o = [['M', x + a, y], ['L', x + w - b, y]];
    if (b) o.push(['C', x + w - k(b), y, x + w, y + k(b), x + w, y + b]); o.push(['L', x + w, y + h - c]);
    if (c) o.push(['C', x + w, y + h - k(c), x + w - k(c), y + h, x + w - c, y + h]); o.push(['L', x + d, y + h]);
    if (d) o.push(['C', x + k(d), y + h, x, y + h - k(d), x, y + h - d]); o.push(['L', x, y + a]);
    if (a) o.push(['C', x, y + k(a), x + k(a), y, x + a, y]); o.push(['Z']); return o;
  },
  ell(cx, cy, rx, ry, ccw) {
    ry = ry == null ? rx : ry; const kx = rx * _K, ky = ry * _K;
    const o = [['M', cx + rx, cy], ['C', cx + rx, cy + ky, cx + kx, cy + ry, cx, cy + ry], ['C', cx - kx, cy + ry, cx - rx, cy + ky, cx - rx, cy], ['C', cx - rx, cy - ky, cx - kx, cy - ry, cx, cy - ry], ['C', cx + kx, cy - ry, cx + rx, cy - ky, cx + rx, cy], ['Z']];
    return ccw ? LG.rev(o) : o;
  },
  circ(cx, cy, r, ccw) { return LG.g.ell(cx, cy, r, r, ccw); },
  ring(cx, cy, R, r) { return LG.g.circ(cx, cy, R).concat(LG.g.circ(cx, cy, r, true)); },
  line(x1, y1, x2, y2) { return [['M', x1, y1], ['L', x2, y2]]; },
  pl(pts, close) { const o = pts.map((p, i) => [i ? 'L' : 'M', p[0], p[1]]); if (close) o.push(['Z']); return o; },
  /* busur elips a0->a1 (derajat, 0 = kanan, searah jarum jam di layar); mulai dgn M kecuali cont */
  arc(cx, cy, rx, ry, a0, a1, cont) {
    ry = ry == null ? rx : ry; const o = [], n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / 90 - 1e-9)), d = (a1 - a0) / n * Math.PI / 180, k = 4 / 3 * Math.tan(d / 4);
    let t = a0 * Math.PI / 180; const P = (t) => [cx + rx * Math.cos(t), cy + ry * Math.sin(t)], D = (t) => [-rx * Math.sin(t), ry * Math.cos(t)];
    const s = P(t); o.push([cont ? 'L' : 'M', s[0], s[1]]);
    for (let i = 0; i < n; i++) { const p0 = P(t), d0 = D(t), t1 = t + d, p1 = P(t1), d1 = D(t1); o.push(['C', p0[0] + k * d0[0], p0[1] + k * d0[1], p1[0] - k * d1[0], p1[1] - k * d1[1], p1[0], p1[1]]); t = t1; }
    return o;
  },
  /* sektor / sektor cincin (derajat); ri=0 -> pie */
  sector(cx, cy, R, ri, a0, a1) {
    let o = LG.g.arc(cx, cy, R, R, a0, a1);
    if (ri > 0) { o = o.concat(LG.g.arc(cx, cy, ri, ri, a1, a0, true)); }
    else o.push(['L', cx, cy]);
    o.push(['Z']); return o;
  },
  /* poligon dgn sudut membulat (fillet lingkaran sejati) */
  poly(pts, r, open) {
    const n = pts.length, o = []; r = r || 0;
    const rr = pts.map((p, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], v1 = [a[0] - p[0], a[1] - p[1]], v2 = [b[0] - p[0], b[1] - p[1]];
      const l1 = Math.hypot(v1[0], v1[1]), l2 = Math.hypot(v2[0], v2[1]); if (!r || (open && (i === 0 || i === n - 1)) || !l1 || !l2) return null;
      const u1 = [v1[0] / l1, v1[1] / l1], u2 = [v2[0] / l2, v2[1] / l2], cs = Math.max(-1, Math.min(1, u1[0] * u2[0] + u1[1] * u2[1])), th = Math.acos(cs);
      if (th < 0.02 || th > Math.PI - 0.02) return null;
      const t = Math.min(r / Math.tan(th / 2), l1 / 2, l2 / 2), rad = t * Math.tan(th / 2), kk = 4 / 3 * Math.tan((Math.PI - th) / 4) * rad;
      const A = [p[0] + u1[0] * t, p[1] + u1[1] * t], B = [p[0] + u2[0] * t, p[1] + u2[1] * t];
      return { A, B, c1: [A[0] - u1[0] * kk, A[1] - u1[1] * kk], c2: [B[0] - u2[0] * kk, B[1] - u2[1] * kk] };
    });
    pts.forEach((p, i) => { const f = rr[i]; if (!f) { o.push([o.length ? 'L' : 'M', p[0], p[1]]); } else { o.push([o.length ? 'L' : 'M', f.A[0], f.A[1]]); o.push(['C', f.c1[0], f.c1[1], f.c2[0], f.c2[1], f.B[0], f.B[1]]); } });
    if (!open) o.push(['Z']); return o;
  }
};
/* konversi busur A -> kubik tidak diperlukan: seluruh geometri dibuat kubik/kuadrat */

/* ratakan path menjadi polyline [[x,y],...] per subpath */
LG.flat = (cm, tol) => {
  tol = tol || 0.35; const subs = []; let cur = null, px = 0, py = 0, sx = 0, sy = 0;
  for (const c of cm) {
    if (c[0] === 'M') { cur = [[c[1], c[2]]]; cur.closed = false; subs.push(cur); px = sx = c[1]; py = sy = c[2]; }
    else if (!cur) continue;
    else if (c[0] === 'L') { cur.push([c[1], c[2]]); px = c[1]; py = c[2]; }
    else if (c[0] === 'Q') { const n = Math.max(4, Math.min(24, Math.ceil(Math.hypot(c[3] - px, c[4] - py) / tol / 8))); for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; cur.push([u * u * px + 2 * u * t * c[1] + t * t * c[3], u * u * py + 2 * u * t * c[2] + t * t * c[4]]); } px = c[3]; py = c[4]; }
    else if (c[0] === 'C') { const L = Math.hypot(c[1] - px, c[2] - py) + Math.hypot(c[3] - c[1], c[4] - c[2]) + Math.hypot(c[5] - c[3], c[6] - c[4]), n = Math.max(4, Math.min(32, Math.ceil(L / tol / 7))); for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; cur.push([u * u * u * px + 3 * u * u * t * c[1] + 3 * u * t * t * c[3] + t * t * t * c[5], u * u * u * py + 3 * u * u * t * c[2] + 3 * u * t * t * c[4] + t * t * t * c[6]]); } px = c[5]; py = c[6]; }
    else if (c[0] === 'Z') { cur.closed = true; px = sx; py = sy; cur = null; }
  }
  return subs;
};
LG.bboxCm = (cm, pad) => { const s = LG.flat(cm); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of s) for (const q of p) { if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; } pad = pad || 0; return x0 > x1 ? null : [x0 - pad, y0 - pad, x1 + pad, y1 + pad]; };
/* bbox kumpulan layer (termasuk tebal garis) */
LG.bounds = items => { let b = null; for (const L of items) { const k = LG.bboxCm(L.cm, L.t === 's' ? (L.sw || 1) / 2 : 0); if (!k) continue; b = b ? [Math.min(b[0], k[0]), Math.min(b[1], k[1]), Math.max(b[2], k[2]), Math.max(b[3], k[3])] : k; } return b; };

/* layer */
LG.L = (cm, c, o) => Object.assign({ cm, c: c || 'p', t: 'f' }, o || {});
LG.S = (cm, c, sw, o) => Object.assign({ cm, c: c || 'p', t: 's', sw: sw || 4, cap: 'round', join: 'round' }, o || {});
LG.xf = (items, m) => { const s = Math.sqrt(LG.det(m)); return items.map(L => { const n = Object.assign({}, L, { cm: LG.tr(L.cm, m) }); if (L.sw) n.sw = L.sw * s; return n; }); };
LG.fit = (items, S, o) => {                                  // pas ke kotak S×S, di tengah (optik: pusat bbox)
  S = S || 100; o = o || {}; const b = LG.bounds(items); if (!b) return items;
  const w = b[2] - b[0], h = b[3] - b[1], k = (S - 2 * (o.pad || 0)) / Math.max(w, h, 1e-6);
  return LG.xf(items, LG.mm(LG.mT(S / 2, S / 2), LG.mm(LG.mS(k), LG.mT(-(b[0] + b[2]) / 2, -(b[1] + b[3]) / 2))));
};
LG.scene = (W, H, items, col, meta) => ({ W, H, parts: [{ m: LG.I.slice(), items }], col: col || {}, meta: meta || {} });
LG.sceneBounds = sc => { let b = null; for (const p of sc.parts) { const it = LG.xf(p.items, p.m), k = LG.bounds(it); if (!k) continue; b = b ? [Math.min(b[0], k[0]), Math.min(b[1], k[1]), Math.max(b[2], k[2]), Math.max(b[3], k[3])] : k; } return b || [0, 0, sc.W, sc.H]; };

/* peta peran warna -> hex untuk varian */
LG.vmap = (col, v, bg) => {
  col = col || {}; const P = col.p || '#2563eb', S = col.s || P, A = col.a || P, I = col.i || '#101216';
  const darkBg = bg ? LG.isDark(bg) : false;
  const fixOn = (c, b) => { if (!b) return c; let x = c, g = 0; while (LG.contrast(x, b) < 4.6 && g++ < 18) { x = LG.tone(x, LG.isDark(b) ? 0.04 : -0.04); } return x; };
  if (v === 'light') return () => '#ffffff';
  if (v === 'black') return () => '#101216';
  if (v === 'prim') return r => r === 'i' ? I : P;
  if (v === 'mono') return r => (darkBg ? '#ffffff' : I);
  if (v === 'dark' || darkBg) { const m = { p: fixOn(P, bg || '#0b0d12'), s: fixOn(S, bg || '#0b0d12'), a: fixOn(A, bg || '#0b0d12'), i: '#f4f5f7' }; return r => m[r] || r; }
  return r => ({ p: P, s: S, a: A, i: I })[r] || r;
};
LG.fillOf = (L, map) => (L.c && L.c[0] === '#') ? L.c : map(L.c);

/* render SVG / Canvas */
LG.inner = (sc, o, mt) => {
  o = o || {}; const map = LG.vmap(sc.col, o.v || 'full', o.bg); let s = '';
  for (const p of sc.parts) {
    const m = mt ? LG.mm(mt, p.m) : p.m, idn = m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1 && !m[4] && !m[5];
    if (!idn) s += `<g transform="matrix(${m.map(v => +v.toFixed(5)).join(' ')})">`;
    for (const L of p.items) {
      const c = LG.fillOf(L, map), d = LG.pstr(L.cm), op = L.op != null && L.op < 1 ? ` opacity="${+L.op.toFixed(3)}"` : '';
      if (L.t === 's') s += `<path d="${d}" fill="none" stroke="${c}" stroke-width="${+(+L.sw).toFixed(3)}" stroke-linecap="${L.cap || 'round'}" stroke-linejoin="${L.join || 'round'}"${op}/>`;
      else s += `<path d="${d}" fill="${c}"${L.rule === 'evenodd' ? ' fill-rule="evenodd"' : ''}${op}/>`;
    }
    if (!idn) s += '</g>';
  }
  return s;
};
LG.svg = (sc, o) => {
  o = o || {}; let [x, y, w, h] = [0, 0, sc.W, sc.H];
  if (o.crop) { const b = LG.sceneBounds(sc), p = o.pad || 0; x = b[0] - p; y = b[1] - p; w = b[2] - b[0] + 2 * p; h = b[3] - b[1] + 2 * p; }
  else if (o.pad) { x -= o.pad; y -= o.pad; w += 2 * o.pad; h += 2 * o.pad; }
  const W = o.w || (o.h ? o.h * w / h : w), H = o.h || (o.w ? o.w * h / w : h);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${+x.toFixed(2)} ${+y.toFixed(2)} ${+w.toFixed(2)} ${+h.toFixed(2)}" width="${+W.toFixed(1)}" height="${+H.toFixed(1)}">`;
  if (o.title) s += `<title>${String(o.title).replace(/[<&>]/g, c => ({ '<': '&lt;', '&': '&amp;', '>': '&gt;' })[c])}</title>`;
  if (o.bg && !o.nofill) s += `<rect x="${+x.toFixed(2)}" y="${+y.toFixed(2)}" width="${+w.toFixed(2)}" height="${+h.toFixed(2)}" fill="${o.bg}"/>`;
  return s + LG.inner(sc, o) + '</svg>';
};
LG.draw = (ctx, sc, o, mt) => {
  o = o || {}; const map = LG.vmap(sc.col, o.v || 'full', o.bg);
  for (const p of sc.parts) {
    const m = mt ? LG.mm(mt, p.m) : p.m; ctx.save(); ctx.transform(m[0], m[1], m[2], m[3], m[4], m[5]);
    for (const L of p.items) {
      const c = LG.fillOf(L, map), P = new Path2D(LG.pstr(L.cm, 3)); ctx.globalAlpha = (o.alpha == null ? 1 : o.alpha) * (L.op != null ? L.op : 1);
      if (L.t === 's') { ctx.strokeStyle = c; ctx.lineWidth = L.sw; ctx.lineCap = L.cap || 'round'; ctx.lineJoin = L.join || 'round'; ctx.stroke(P); }
      else { ctx.fillStyle = c; ctx.fill(P, L.rule === 'evenodd' ? 'evenodd' : 'nonzero'); }
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;
};
/* skema -> canvas siap pakai (tekstur 3D, PNG) */
LG.toCanvas = (sc, w, h, o) => {
  o = o || {}; const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const ctx = cv.getContext('2d');
  if (o.bg) { ctx.fillStyle = o.bg; ctx.fillRect(0, 0, w, h); }
  const b = o.crop === false ? [0, 0, sc.W, sc.H] : LG.sceneBounds(sc), pad = (o.pad == null ? 0 : o.pad) * Math.min(w, h), bw = b[2] - b[0], bh = b[3] - b[1], k = Math.min((w - 2 * pad) / bw, (h - 2 * pad) / bh);
  LG.draw(ctx, sc, o, [k, 0, 0, k, (w - bw * k) / 2 - b[0] * k, (h - bh * k) / 2 - b[1] * k]); return cv;
};

/* ====== Font & teks (opentype.js) ====== */
LG.cfg = () => (typeof window !== 'undefined' && window.__LG_CFG) || (typeof globalThis !== 'undefined' && globalThis.__LG_CFG) || {};
LG.fontOf = id => LGF[id] ? { id, name: LGF[id][0], cat: LGF[id][1], w: LGF[id][2], mood: LGF[id][3].split(' ') } : null;
LG.nearW = (id, w) => { const a = (LGF[id] || [0, 0, [400]])[2]; return a.reduce((b, x) => Math.abs(x - w) < Math.abs(b - w) ? x : b, a[0]); };
LG.fontUrl = (id, w) => { const c = LG.cfg(); return c.fontUrl ? c.fontUrl(id, w) : 'https://cdn.jsdelivr.net/npm/@fontsource/' + id + '@' + LGF_VER + '/files/' + id + '-latin-' + w + '-normal.woff'; };
LG.fontUrls = (id, w) => { const c = LG.cfg(); if (c.fontUrl) return [c.fontUrl(id, w)]; const p = '@fontsource/' + id + '@' + LGF_VER + '/files/' + id + '-latin-' + w + '-normal.woff'; return ['https://cdn.jsdelivr.net/npm/' + p, 'https://unpkg.com/' + p, 'https://fastly.jsdelivr.net/npm/' + p]; };
LG.fetchFont = async (id, w) => { let err; for (const u of LG.fontUrls(id, w)) { try { const r = await fetch(u); if (r.ok) return await r.arrayBuffer(); err = new Error('font ' + r.status); } catch (e) { err = e; } } throw err || new Error('font'); };
LG.OT_SRC = [['https://cdn.jsdelivr.net/npm/opentype.js@1.3.4/dist/opentype.min.js', 'sha384-3TaxGqyHrMuRIWY5Z5WHNIzgNRqGIUJE+mk6tm+g1wkm9Ux2kUyOLfy9AsNWXA6u'], ['https://unpkg.com/opentype.js@1.3.4/dist/opentype.min.js', 'sha384-3TaxGqyHrMuRIWY5Z5WHNIzgNRqGIUJE+mk6tm+g1wkm9Ux2kUyOLfy9AsNWXA6u']];
LG.loadScript = (srcs, test) => new Promise((res, rej) => {
  if (test()) return res(); const list = srcs.slice();
  const next = () => { const s = list.shift(); if (!s) return rej(new Error('gagal memuat skrip')); const el = document.createElement('script'); el.src = s[0]; if (s[1]) { el.integrity = s[1]; el.crossOrigin = 'anonymous'; } el.onload = () => test() ? res() : next(); el.onerror = next; document.head.appendChild(el); };
  next();
});
LG._ot = null; LG._fc = {}; LG._fs = {};
LG.otReady = () => {
  if (LG._ot) return LG._ot; const c = LG.cfg();
  if (c.ot) return (LG._ot = Promise.resolve(c.ot));
  return (LG._ot = LG.loadScript((c.otUrls ? c.otUrls.map(u => [u]) : LG.OT_SRC), () => typeof opentype !== 'undefined').then(() => opentype));
};
LG.load = (id, w) => {
  w = LG.nearW(id, w); const k = id + '|' + w; if (LG._fc[k]) return LG._fc[k]; const c = LG.cfg();
  return (LG._fc[k] = LG.otReady().then(ot => (c.loadBuf ? c.loadBuf(id, w) : LG.fetchFont(id, w))
    .then(b => { const f = ot.parse(b); f._k = k; LG._fs[k] = f; return f; })).catch(e => { delete LG._fc[k]; throw e; }));
};
LG.loadAll = list => Promise.all(Array.from(new Set(list.map(x => x[0] + '|' + LG.nearW(x[0], x[1])))).map(s => { const p = s.split('|'); return LG.load(p[0], +p[1]); }));
LG.fsync = (id, w) => LG._fs[id + '|' + LG.nearW(id, w)] || null;
LG.cmOT = (cmds, dx, dy) => cmds.map(c => c.type === 'M' ? ['M', c.x + dx, c.y + dy] : c.type === 'L' ? ['L', c.x + dx, c.y + dy] : c.type === 'Q' ? ['Q', c.x1 + dx, c.y1 + dy, c.x + dx, c.y + dy] : c.type === 'C' ? ['C', c.x1 + dx, c.y1 + dy, c.x2 + dx, c.y2 + dy, c.x + dx, c.y + dy] : ['Z']);
/* teks -> outline.  hasil: {cm,w,capH,xH,asc,desc}; baseline y=0 */
LG.text = (font, str, size, o) => {
  o = o || {}; const up = font.unitsPerEm, k = size / up, tr = (o.track || 0) * size; let x = 0, cm = [];
  const gl = font.stringToGlyphs(str);
  gl.forEach((g, i) => {
    const p = g.getPath(x, 0, size); if (p.commands.length) cm = cm.concat(LG.cmOT(p.commands, 0, 0));
    let adv = (g.advanceWidth || 0) * k; if (i < gl.length - 1) { try { adv += (font.getKerningValue(g, gl[i + 1]) || 0) * k; } catch (e) { } }
    x += adv + (i < gl.length - 1 ? tr : 0);
  });
  const os = font.tables && font.tables.os2, capH = ((os && os.sCapHeight) || up * 0.7) * k, xH = ((os && os.sxHeight) || up * 0.5) * k;
  return { cm, w: x, capH, xH, asc: font.ascender * k, desc: -font.descender * k };
};
/* teks mengikuti busur: pusat (cx,cy), radius r, sudut tengah a (derajat; -90 = atas); sisi 'out' atau 'in' */
LG.arcText = (font, str, size, cx, cy, r, a, o) => {
  o = o || {}; const bot = o.bottom, T = LG.text(font, str, size, o), span = T.w / r;      // radian
  const gl = font.stringToGlyphs(str), k = size / font.unitsPerEm, tr = (o.track || 0) * size; let x = 0, cm = [];
  gl.forEach((g, i) => {
    const adv = (g.advanceWidth || 0) * k, mid = x + adv / 2, th = (a * Math.PI / 180) + (mid - T.w / 2) / r * (bot ? -1 : 1);
    const p = g.getPath(-adv / 2, 0, size); if (p.commands.length) {
      const rot = bot ? th - Math.PI / 2 : th + Math.PI / 2, c = Math.cos(rot), s = Math.sin(rot), px = cx + r * Math.cos(th), py = cy + r * Math.sin(th);
      cm = cm.concat(LG.tr(LG.cmOT(p.commands, 0, 0), [c, s, -s, c, px, py]));
    }
    let ad = adv; if (i < gl.length - 1) { try { ad += (font.getKerningValue(g, gl[i + 1]) || 0) * k; } catch (e) { } } x += ad + tr;
  });
  return { cm, w: T.w, span, capH: T.capH };
};
