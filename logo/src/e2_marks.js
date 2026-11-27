/* ================= Keluarga bentuk logo (mark) ================= */
/* konvensi: generator => {items:[layer], tag}; koordinat bebas, dinormalkan LG.fit ke kotak 100 */
LG.M = {};
/* tetesan: lingkaran (cx,cy,rr) + ujung lancip (tx,ty) */
LG.tear = (cx, cy, rr, tx, ty) => { const dx = tx - cx, dy = ty - cy, d = Math.hypot(dx, dy), b = Math.atan2(dy, dx), be = Math.acos(Math.min(1, rr / d)), a0 = (b + be) * 180 / Math.PI, a1 = a0 + 360 - 2 * be * 180 / Math.PI, p = [cx + rr * Math.cos(b + be), cy + rr * Math.sin(b + be)]; return [['M', tx, ty], ['L', p[0], p[1]]].concat(LG.g.arc(cx, cy, rr, rr, a0, a1, true)).concat([['Z']]); };

/* ---- grid: ubin modular (gaya Bauhaus) ---- */
LG.M.grid = (r, o) => {
  const st = o.st, n = o.n || r.wpick([2, 4], [6, 3]), S = 100 / n, g = Math.max(0.6, st.gap * S * 0.9), s = S - g;
  const dist = r.shuffle(['qc', 'hc', 'tr', 'lf', 'qc', 'lf']).slice(0, r.int(1, 2)), kinds = dist.concat(r.chance(0.5) ? ['sq'] : ['ci']);
  const sym = r.wpick(['rot4', 'rot2', 'mx', 'my'], [5, 3, 3, 1]);
  const shape = (k, x, y, q) => {
    const rr = st.rad * s * 0.8; let cm;
    if (k === 'sq') cm = LG.g.rect(x, y, s, s, rr);
    else if (k === 'ci') cm = LG.g.circ(x + s / 2, y + s / 2, s / 2);
    else if (k === 'qc') cm = LG.g.sector(x, y, s, 0, 0, 90);
    else if (k === 'hc') cm = LG.g.sector(x, y + s / 2, s / 2, 0, -90, 90);
    else if (k === 'tr') cm = LG.g.poly([[x, y], [x + s, y], [x, y + s]], rr * 0.5);
    else cm = LG.g.rect(x, y, s, s, [s / 2, 0, s / 2, 0]);
    return q ? LG.tr(cm, LG.mR(q * 90, x + s / 2, y + s / 2)) : cm;
  };
  const pool = r.chance(0.5) ? ['p', 's'] : ['p', 's', 'a'], rl = () => r.wpick(pool, pool.length === 2 ? [3, 2] : [3, 2, 1.2]);
  const items = [], used = {}, add = (cm, c) => items.push(LG.L(cm, c)), h = n / 2;
  const ops = { rot4: [0, 1, 2, 3].map(k => m => LG.mR(90 * k, 50, 50)), rot2: [0, 2].map(k => m => LG.mR(90 * k, 50, 50)), mx: [() => LG.I, () => [-1, 0, 0, 1, 100, 0]], my: [() => LG.I, () => [1, 0, 0, -1, 0, 100]] }[sym];
  const cols = sym === 'mx' ? h : n, rows = sym === 'my' ? h : (sym === 'rot4' ? h : (sym === 'rot2' ? h : n));
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const k = r.pick(kinds), q = r.int(0, 3), c = rl(); if (n === 4 && r.chance(0.1)) continue; used[k] = 1;
    for (const op of ops) add(LG.tr(shape(k, i * S + g / 2, j * S + g / 2, q), op()), c);
  }
  return { items, tag: 'grid-' + sym, kinds: Object.keys(used) };
};

/* ---- radial: kelopak berputar ---- */
LG.M.radial = (r, o) => {
  const st = o.st, type = o.type || r.wpick(['leaf', 'pill', 'tear', 'wedge'], [4, 2, 3, 3]);
  const n = o.n || (type === 'pill' ? r.pick([6, 8]) : type === 'wedge' ? r.pick([4, 5, 6, 8]) : r.pick([4, 5, 6, 6, 8]));
  const R = 46, items = [], pool = r.pick([['p'], ['p', 's'], ['p', 's', 'a'], ['p', 'a']]), ri = type === 'pill' ? r.range(10, 16) : r.range(5, 10);
  const rot0 = (n % 2 === 0 && r.chance(0.5)) ? 180 / n : 0;
  for (let k = 0; k < n; k++) {
    const c = pool[k % pool.length]; let cm;
    if (type === 'leaf') {
      const w = Math.min(R * Math.sin(Math.PI / n) * r.range(0.55, 0.75), 17); cm = [['M', 0, -ri], ['C', w, -ri - (R - ri) * 0.22, w, -R + (R - ri) * 0.28, 0, -R], ['C', -w, -R + (R - ri) * 0.28, -w, -ri - (R - ri) * 0.22, 0, -ri], ['Z']];
    } else if (type === 'pill') {
      const w = Math.min(r.range(0.3, 0.42) * 2 * Math.PI * ((R + ri) / 2) / n, 14); cm = LG.g.rect(-w / 2, -R, w, R - ri, w / 2);
    } else if (type === 'tear') {
      const rr = Math.min(R * Math.sin(Math.PI / n) * r.range(0.62, 0.78), 17); cm = LG.tear(0, -(R - rr), rr, 0, -ri);
    } else {
      const gp = r.range(2.5, 5) * (6 / n + 0.5);
      cm = LG.g.sector(0, 0, R, Math.max(ri, 9) * 1.25, -90 - 180 / n + gp / 2, -90 + 180 / n - gp / 2);
    }
    items.push(LG.L(LG.tr(cm, LG.mm(LG.mT(50, 50), LG.mR(rot0 + k * 360 / n))), c));
  }
  if (r.chance(type === 'tear' || type === 'pill' ? 0.4 : 0.2)) items.push(LG.L(LG.g.circ(50, 50, r.range(3.5, 5.5)), r.pick(['a', 'i', 'p'])));
  return { items, tag: 'radial-' + type };
};

/* ---- flow: goresan mengalir (stroke) ---- */
LG.M.flow = (r, o) => {
  const st = o.st, sw = st.sw || 11, type = o.type || r.wpick(['wave', 'loop', 'zig', 'step', 'orbit', 'conv', 'arrow'], [3, 3, 3, 2, 1.5, 3, 2.5]), items = [];
  const rp = r.pick([['p', 's', 'a'], ['p', 'p', 's'], ['p', 's', 's'], ['s', 'p', 'a']]);
  const S = (cm, c, w) => items.push(LG.S(cm, c, w || sw));
  if (type === 'wave') {
    const k = r.int(2, 3), amp = r.range(8, 13), len = 80, n2 = r.pick([1, 1.5, 2]), gap = sw * 1.6;
    for (let i = 0; i < k; i++) { const pts = [], y0 = 50 + (i - (k - 1) / 2) * gap; for (let x = 0; x <= len; x += 3) pts.push([10 + x, y0 + Math.sin(x / len * Math.PI * 2 * n2) * amp]); S(LG.g.pl(pts), rp[i % rp.length]); }
  } else if (type === 'loop') {
    const R = 32, a = r.pick([140, 160, 175]), ah = (A, c) => { const t = A * Math.PI / 180, p = [50 + R * Math.cos(t), 50 + R * Math.sin(t)], tg = t + Math.PI / 2, h = 12, b1 = [p[0] - h * Math.cos(tg - 0.62), p[1] - h * Math.sin(tg - 0.62)], b2 = [p[0] - h * Math.cos(tg + 0.62), p[1] - h * Math.sin(tg + 0.62)]; items.push(LG.S([['M', b1[0], b1[1]], ['L', p[0] + 2.5 * Math.cos(tg), p[1] + 2.5 * Math.sin(tg)], ['L', b2[0], b2[1]]], c, sw * 0.85)); };
    S(LG.g.arc(50, 50, R, R, -90 - a / 2 + 20, -90 + a / 2 + 20), rp[0]); S(LG.g.arc(50, 50, R, R, 90 - a / 2 + 20, 90 + a / 2 + 20), rp[1]); ah(-90 + a / 2 + 20, rp[0]); ah(90 + a / 2 + 20, rp[1]);
  } else if (type === 'zig') {
    S(LG.g.pl([[14, 74], [36, 46], [52, 62], [84, 26]]), rp[0], sw); S([['M', 62, 26], ['L', 84, 26], ['L', 84, 48]], rp[1], sw);
  } else if (type === 'step') {
    const n = r.int(3, 4), pts = []; for (let i = 0; i < n; i++) { pts.push([14 + i * (72 / n), 82 - i * (58 / n)]); pts.push([14 + (i + 1) * (72 / n), 82 - i * (58 / n)]); }
    S(LG.g.pl(pts), rp[0], sw); S([['M', 64, 22], ['L', 86, 22], ['L', 86, 44]], rp[1], sw * 0.9);
  } else if (type === 'orbit') {
    const rx = 40, ry = r.range(15, 20), k = r.pick([2, 3]); for (let i = 0; i < k; i++) items.push(LG.S(LG.tr(LG.g.ell(50, 50, rx, ry), LG.mR(i * 180 / k + r.pick([0, 20]), 50, 50)), rp[i % rp.length], Math.max(5, sw * 0.6)));
    items.push(LG.L(LG.g.circ(50, 50, 6.5), 'a'));
  } else if (type === 'conv') {
    const k = r.pick([3, 3, 4]), ys = Array.from({ length: k }, (_, i) => 22 + i * (56 / (k - 1))), ex = 76, ey = 50;
    ys.forEach((y, i) => S([['M', 18, y], ['C', 46, y, 54, ey, ex - 10, ey]], rp[i % rp.length], Math.max(5, sw * 0.62))); ys.forEach((y, i) => items.push(LG.L(LG.g.circ(14, y, 7), rp[i % rp.length]))); items.push(LG.L(LG.g.circ(ex, ey, 11), 'a'));
  } else {
    S([['M', 14, 50], ['L', 78, 50]], rp[0], sw); S([['M', 54, 24], ['L', 82, 50], ['L', 54, 76]], rp[1], sw);
    if (r.chance(0.6)) { S([['M', 14, 28], ['L', 40, 28]], rp[2 % rp.length], sw * 0.65); S([['M', 14, 72], ['L', 40, 72]], rp[2 % rp.length], sw * 0.65); }
  }
  return { items, tag: 'flow-' + type };
};

/* ---- chev: chevron ganda (kompak) ---- */
LG.M.chev = (r, o) => {
  const st = o.st, n = o.n || r.int(2, 3), t = r.range(12, 17), items = [], pool = r.pick([['p'], ['p', 's'], ['p', 's', 'a'], ['s', 'p']]), dir = r.pick([0, 0, 90, 270, 180]);
  const w = 30, h = 56, gap = t * 1.55;
  for (let i = 0; i < n; i++) { const x = 50 + (i - (n - 1) / 2) * gap - w / 2; items.push(LG.S(LG.tr([['M', x, 50 - h / 2], ['L', x + w, 50], ['L', x, 50 + h / 2]], LG.mR(dir, 50, 50)), pool[i % pool.length], t, { join: st.rad > 0.1 ? 'round' : 'miter', cap: st.rad > 0.1 ? 'round' : 'butt' })); }
  return { items, tag: 'chev' };
};

/* ---- cube: kubus isometrik ---- */
LG.M.cube = (r, o) => {
  const st = o.st, type = o.type || r.wpick(['solid', 'open', 'stack', 'wire', 'split'], [5, 3, 2, 2, 2]), items = [], R = 46, cx = 50, cy = 50, gp = Math.max(1.6, st.gap * 22), rr = st.rad * 7;
  const roles = r.pick([['s', 'p', 'a'], ['p', 's', 'a'], ['a', 'p', 's'], ['p', 'p', 's']]);
  const V = (cx2, cy2, R2, a) => [cx2 + R2 * Math.cos((a - 90) * Math.PI / 180), cy2 + R2 * Math.sin((a - 90) * Math.PI / 180)];
  const face = (pts, c, shrink) => { const m = [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length], f = 1 - shrink / 24; items.push(LG.L(LG.g.poly(pts.map(p => [m[0] + (p[0] - m[0]) * f, m[1] + (p[1] - m[1]) * f]), rr), c)); };
  const cube = (x, y, R2, no) => { const t = V(x, y, R2, 0), ur = V(x, y, R2, 60), lr = V(x, y, R2, 120), b = V(x, y, R2, 180), ll = V(x, y, R2, 240), ul = V(x, y, R2, 300), c = [x, y], k = gp * R2 / R; if (no !== 't') face([t, ur, c, ul], roles[0], k); face([ul, c, b, ll], roles[1], k); face([ur, lr, b, c], roles[2], k); };
  const T = V(cx, cy, R, 0), UR = V(cx, cy, R, 60), LR = V(cx, cy, R, 120), B = V(cx, cy, R, 180), LL = V(cx, cy, R, 240), UL = V(cx, cy, R, 300), C = [cx, cy];
  if (type === 'solid') cube(cx, cy, R);
  else if (type === 'open') { cube(cx, cy, R, 't'); items.push(LG.S(LG.g.pl([UL, T, UR, C], true), roles[0], 6, { join: 'round' })); }
  else if (type === 'stack') { cube(cx - 15, cy + 15, 29); cube(cx + 7, cy - 9, 34); }
  else if (type === 'wire') { items.push(LG.S(LG.g.pl([T, UR, LR, B, LL, UL], true), roles[0], 6.5, { join: 'round' })); items.push(LG.S(LG.g.pl([UL, C, UR]), roles[1], 6.5)); items.push(LG.S(LG.g.pl([C, B]), roles[1], 6.5)); }
  else { face([T, UR, C, UL], roles[0], gp * 1.3); face([UL, C, B, LL, ], roles[1], gp * 1.3); items.push(LG.S(LG.g.pl([UR, LR, B, C], true), roles[2], 6, { join: 'round' })); }
  return { items, tag: 'cube-' + type };
};

/* ---- bars: batang naik / gelombang suara ---- */
LG.M.bars = (r, o) => {
  const st = o.st, n = o.n || r.int(3, 5), type = o.type || r.pick(['up', 'up', 'wave', 'stair', 'slant']), items = [], gap = r.range(5, 8), w = (88 - (n - 1) * gap) / n, pool = r.pick([['p'], ['p', 'p', 's'], ['p', 's', 'a'], ['s', 'p']]);
  const rad = st.rad > 0.1 ? w / 2 : st.rad * w;
  for (let i = 0; i < n; i++) {
    let h; if (type === 'up' || type === 'slant') h = 28 + (i / (n - 1)) * 54; else if (type === 'stair') h = 28 + Math.round(i * 54 / (n - 1) / 9) * 9; else h = 26 + 56 * (1 - Math.abs(i - (n - 1) / 2) / ((n - 1) / 2) * 0.66) * (i % 2 ? 0.9 : 1);
    const x = 6 + i * (w + gap), y = type === 'wave' ? 50 - h / 2 : 90 - h; let cm = LG.g.rect(x, y, w, h, type === 'wave' ? w / 2 : [rad, rad, st.rad > 0.1 ? rad * 0.5 : 0, st.rad > 0.1 ? rad * 0.5 : 0]);
    if (type === 'slant') cm = LG.tr(cm, [1, 0, -0.3, 1, 0.3 * 90, 0]); items.push(LG.L(cm, pool[i % pool.length]));
  }
  return { items, tag: 'bars-' + type };
};

/* ---- ring: lingkaran, orbit, gerhana ---- */
LG.M.ring = (r, o) => {
  const st = o.st, type = o.type || r.wpick(['orbit', 'target', 'eclipse', 'dual', 'arcs', 'half'], [3, 2, 3, 2, 3, 1]), items = [], sw = Math.max(9, st.sw || 12), rp = r.pick([['p', 's', 'a'], ['p', 'a'], ['p', 's']]);
  if (type === 'orbit') {
    const a0 = r.int(-60, 40), gap = r.int(50, 90); items.push(LG.S(LG.g.arc(50, 50, 36, 36, a0 + gap, a0 + 360), rp[0], sw)); const t = (a0 + gap / 2) * Math.PI / 180;
    items.push(LG.L(LG.g.circ(50 + 36 * Math.cos(t), 50 + 36 * Math.sin(t), sw * 0.78), rp[rp.length > 1 ? 1 : 0]));
  } else if (type === 'target') {
    const a = r.pick([-50, 40, 130]); items.push(LG.L(LG.g.circ(50, 50, 14), rp[0])); items.push(LG.S(LG.g.circ(50, 50, 29), rp[1 % rp.length], sw * 0.7)); items.push(LG.S(LG.g.arc(50, 50, 44, 44, a, a + 200), rp[2 % rp.length], sw * 0.7));
  } else if (type === 'eclipse') {
    const R = 42, d = r.range(14, 24), a = r.pick([-45, 45, 135, 225]) * Math.PI / 180, ox = Math.cos(a) * d, oy = Math.sin(a) * d, Ri = R * r.range(0.82, 0.95);
    const cxi = 50 + ox, cyi = 50 + oy, dd = Math.hypot(ox, oy), A = (R * R - Ri * Ri + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, R * R - A * A)), ux = ox / dd, uy = oy / dd, px = 50 + A * ux, py = 50 + A * uy;
    const p1 = [px - h * uy, py + h * ux], p2 = [px + h * uy, py - h * ux], th1 = Math.atan2(p1[1] - 50, p1[0] - 50) * 180 / Math.PI, th2 = Math.atan2(p2[1] - 50, p2[0] - 50) * 180 / Math.PI;
    const big = LG.g.arc(50, 50, R, R, th1, th1 + ((th2 - th1 + 360) % 360 || 360)), q1 = Math.atan2(p2[1] - cyi, p2[0] - cxi) * 180 / Math.PI, q2 = Math.atan2(p1[1] - cyi, p1[0] - cxi) * 180 / Math.PI;
    items.push(LG.L(big.concat(LG.g.arc(cxi, cyi, Ri, Ri, q1, q1 - ((q1 - q2 + 360) % 360 || 360), true)).concat([['Z']]), rp[0])); items.push(LG.L(LG.g.circ(50 + ox * 0.35, 50 + oy * 0.35, R * 0.22), rp[1 % rp.length]));
  } else if (type === 'dual') {
    items.push(LG.S(LG.g.circ(38, 50, 24), rp[0], sw * 0.8)); items.push(LG.S(LG.g.circ(62, 50, 24), rp[1 % rp.length], sw * 0.8));
  } else if (type === 'arcs') {
    const k = r.pick([3, 3, 4]), span = 360 / k - r.range(22, 34), off = r.int(0, 90); for (let i = 0; i < k; i++) items.push(LG.S(LG.g.arc(50, 50, 36, 36, off + i * 360 / k, off + i * 360 / k + span), rp[i % rp.length], sw * 0.95));
  } else {
    const a = r.pick([0, 45, 90, 135]); items.push(LG.L(LG.tr(LG.g.sector(50, 50, 42, 0, -90 + 4, 90 - 4), LG.mR(a, 50, 50)), rp[0])); items.push(LG.L(LG.tr(LG.g.sector(50, 50, 42, 0, 90 + 4, 270 - 4), LG.mR(a, 50, 50)), rp[1 % rp.length]));
  }
  return { items, tag: 'ring-' + type };
};
