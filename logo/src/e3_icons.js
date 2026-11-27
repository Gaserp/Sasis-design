/* ================= Ikon geometris (bentuk padat) ================= */
LG.ICONS = {
  parcel: (r, st) => [LG.L(LG.g.rect(16, 36, 68, 50, 6 + st.rad * 8), 'p'), LG.L(LG.g.rect(10, 20, 80, 20, 5 + st.rad * 6), 's'), LG.L(LG.g.rect(42, 20, 16, 38, 4), 'a')],
  truck: (r, st) => [LG.L(LG.g.rect(6, 26, 52, 42, 5 + st.rad * 5), 'p'), LG.L(LG.g.poly([[62, 38], [80, 38], [94, 54], [94, 68], [62, 68]], 4 + st.rad * 5), 's'), LG.L(LG.g.ring(26, 72, 10, 4), 'i'), LG.L(LG.g.ring(76, 72, 10, 4), 'i')],
  pin: (r, st) => [LG.L(LG.tear(50, 38, 30, 50, 94).concat(LG.g.circ(50, 38, 12, true)), 'p')],
  shield: (r, st) => { const L = [['M', 47, 10], ['L', 16, 22], ['L', 16, 48], ['C', 16, 68, 30, 82, 47, 92], ['Z']], R = [['M', 53, 10], ['L', 84, 22], ['L', 84, 48], ['C', 84, 68, 70, 82, 53, 92], ['Z']]; return [LG.L(L, 'p'), LG.L(R, 's')]; },
  sprout: (r, st) => { const lens = (len, w, a, x, y, c) => LG.L(LG.tr([['M', 0, 0], ['C', w, -len * 0.25, w, -len * 0.75, 0, -len], ['C', -w, -len * 0.75, -w, -len * 0.25, 0, 0], ['Z']], LG.mm(LG.mT(x, y), LG.mR(a))), c); return [LG.S([['M', 50, 94], ['L', 50, 56]], 'p', 8), lens(46, 17, -42, 50, 66, 'p'), lens(50, 18, 40, 50, 56, 's')]; },
  bolt: (r, st) => [LG.L(LG.g.poly([[58, 6], [20, 56], [46, 56], [38, 94], [80, 40], [54, 40]], 3 + st.rad * 6), 'p')],
  drop: (r, st) => [LG.L(LG.tear(50, 62, 30, 50, 6).concat(LG.g.ell(40, 66, 6, 11, true)), 'p')],
  flame: (r, st) => [LG.L([['M', 50, 6], ['C', 58, 26, 82, 36, 82, 62], ['C', 82, 80, 68, 94, 50, 94], ['C', 32, 94, 18, 80, 18, 62], ['C', 18, 48, 26, 40, 32, 30], ['C', 36, 40, 42, 42, 44, 40], ['C', 52, 32, 46, 18, 50, 6], ['Z']], 'p'), LG.L(LG.tr([['M', 50, 52], ['C', 56, 64, 66, 68, 66, 78], ['C', 66, 88, 58, 94, 50, 94], ['C', 42, 94, 34, 88, 34, 78], ['C', 34, 68, 44, 64, 50, 52], ['Z']], LG.I), 'a')],
  star: (r, st) => { const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 20 : 46; pts.push([50 + rr * Math.cos(a), 54 + rr * Math.sin(a)]); } return [LG.L(LG.g.poly(pts, 3 + st.rad * 5), 'p')]; },
  heart: (r, st) => [LG.L([['M', 50, 88], ['C', 20, 66, 8, 50, 8, 34], ['C', 8, 20, 20, 12, 32, 12], ['C', 40, 12, 47, 16, 50, 24], ['C', 53, 16, 60, 12, 68, 12], ['C', 80, 12, 92, 20, 92, 34], ['C', 92, 50, 80, 66, 50, 88], ['Z']], 'p')],
  cup: (r, st) => [LG.L([['M', 14, 34], ['L', 74, 34], ['L', 74, 56], ['C', 74, 76, 62, 88, 44, 88], ['C', 26, 88, 14, 76, 14, 56], ['Z']], 'p'), LG.S(LG.g.arc(76, 52, 13, 15, -80, 100), 's', 8), LG.S([['M', 30, 22], ['C', 24, 14, 36, 10, 30, 2]], 'a', 5), LG.S([['M', 52, 22], ['C', 46, 14, 58, 10, 52, 2]], 'a', 5)],
  home: (r, st) => [LG.L(LG.g.poly([[50, 6], [96, 48], [4, 48]], 4 + st.rad * 5), 's'), LG.L(LG.g.rect(18, 54, 64, 36, 4 + st.rad * 4).concat(LG.rev(LG.g.rect(43, 66, 14, 24, 3))), 'p')],
  bag: (r, st) => [LG.L(LG.g.rect(14, 34, 72, 56, 9 + st.rad * 6), 'p'), LG.S([['M', 34, 40], ['L', 34, 30], ['C', 34, 10, 66, 10, 66, 30], ['L', 66, 40]], 's', 8)],
  book: (r, st) => [LG.L([['M', 47, 24], ['C', 36, 14, 20, 12, 6, 16], ['L', 6, 78], ['C', 20, 74, 36, 76, 47, 86], ['Z']], 'p'), LG.L([['M', 53, 24], ['C', 64, 14, 80, 12, 94, 16], ['L', 94, 78], ['C', 80, 74, 64, 76, 53, 86], ['Z']], 's')],
  compass: (r, st) => [LG.L(LG.g.ring(50, 50, 44, 35), 'p'), LG.L(LG.tr(LG.g.poly([[50, 18], [60, 50], [40, 50]], 1), LG.mR(45, 50, 50)), 'a'), LG.L(LG.tr(LG.g.poly([[50, 82], [60, 50], [40, 50]], 1), LG.mR(45, 50, 50)), 'p')],
  wifi: (r, st) => [LG.S(LG.g.arc(50, 78, 62, 62, -135, -45), 'p', 8.5), LG.S(LG.g.arc(50, 78, 42, 42, -135, -45), 's', 8.5), LG.S(LG.g.arc(50, 78, 22, 22, -135, -45), 'p', 8.5), LG.L(LG.g.circ(50, 78, 7), 'a')],
  cloud: (r, st) => [LG.L(LG.g.circ(32, 58, 19).concat(LG.g.circ(54, 42, 26)).concat(LG.g.circ(76, 60, 17)).concat(LG.g.rect(30, 58, 48, 19, 0)), 'p')],
  bulb: (r, st) => [LG.L(LG.g.circ(50, 40, 28).concat(LG.g.rect(36, 58, 28, 20, 4)), 'p'), LG.L(LG.g.rect(38, 80, 24, 7, 3.5), 's'), LG.L(LG.g.rect(42, 90, 16, 6, 3), 's')],
  chat: (r, st) => [LG.L(LG.g.rect(8, 14, 84, 58, 16).concat([['M', 22, 70], ['L', 18, 92], ['L', 46, 72], ['Z']]).concat(LG.g.circ(32, 43, 6, true)).concat(LG.g.circ(50, 43, 6, true)).concat(LG.g.circ(68, 43, 6, true)), 'p')],
  gear: (r, st) => { let cm = LG.g.circ(50, 50, 31); for (let i = 0; i < 8; i++) cm = cm.concat(LG.tr(LG.g.rect(-8, -45, 16, 22, 3), LG.mm(LG.mT(50, 50), LG.mR(i * 45)))); return [LG.L(cm.concat(LG.g.circ(50, 50, 14, true)), 'p')]; },
  cross: (r, st) => [LG.L(LG.g.rect(36, 8, 28, 84, 8 + st.rad * 6).concat(LG.g.rect(8, 36, 84, 28, 8 + st.rad * 6)), 'p')],
  paw: (r, st) => [LG.L(LG.g.ell(50, 66, 25, 21).concat(LG.g.ell(22, 44, 9, 12)).concat(LG.g.ell(40, 26, 9, 13)).concat(LG.g.ell(60, 26, 9, 13)).concat(LG.g.ell(78, 44, 9, 12)), 'p')],
  camera: (r, st) => [LG.L(LG.g.rect(6, 26, 88, 62, 12 + st.rad * 6).concat(LG.g.rect(30, 14, 28, 16, 5)).concat(LG.g.circ(50, 57, 21, true)), 'p'), LG.L(LG.g.circ(50, 57, 12), 'a')],
  cart: (r, st) => [LG.S([['M', 6, 14], ['L', 22, 14], ['L', 34, 62], ['L', 80, 62]], 's', 8), LG.L(LG.g.poly([[26, 28], [92, 28], [82, 56], [34, 56]], 4), 'p'), LG.L(LG.g.circ(42, 82, 8), 'a'), LG.L(LG.g.circ(72, 82, 8), 'a')]
};
LG.ICON_NAMES = Object.keys(LG.ICONS);
LG.M.icon = (r, o) => { const nm = o.icon || r.pick(LG.ICON_NAMES); return { items: LG.ICONS[nm](r, o.st), tag: 'icon-' + nm, icon: nm }; };
