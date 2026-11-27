// kontak sheet mark: node sheet.js fam [n] [seed0]
const LG=require('./lgnode')();const fs=require('fs');
const fam=process.argv[2]||'grid',N=+process.argv[3]||24,S0=+process.argv[4]||1;
const pals=[{p:'#2563eb',s:'#f59e0b',a:'#10b981',i:'#111'},{p:'#0f766e',s:'#f97316',a:'#facc15',i:'#111'},{p:'#7c3aed',s:'#ec4899',a:'#22d3ee',i:'#111'},{p:'#111827',s:'#ef4444',a:'#f59e0b',i:'#111'}];
let cells='';
for(let i=0;i<N;i++){
  const seed=S0+i,r=LG.rng(seed*7919),st={rad:r.pick([0,0.15,0.35,0.5]),gap:r.pick([0.04,0.07,0.1]),sw:r.pick([9,11,13])};
  let m;try{m=LG.M[fam](r,{st});}catch(e){cells+=`<div class=c>ERR ${e.message}</div>`;continue}
  const items=LG.fit(m.items,100,{pad:0});
  const sc=LG.scene(100,100,items,pals[i%4]);
  cells+=`<div class=c>${LG.svg(sc,{w:120,pad:8,bg:'#fff'})}<small>${seed} ${m.tag} r${st.rad} g${st.gap}</small></div>`;
}
fs.writeFileSync('/tmp/v11/out/sheet_'+fam+'.html',`<meta charset=utf8><style>body{margin:8px;background:#e9ecef;font:10px sans-serif}.g{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}.c{background:#fff;text-align:center;padding:4px;border-radius:4px}svg{display:block;margin:auto}</style><div class=g>${cells}</div>`);
