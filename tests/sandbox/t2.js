const LG=require('./lgnode')();const fs=require('fs');
(async()=>{
  const br={name:process.argv[2]||'Sasis Fulfillment',tagline:process.argv[3]||'Gudang & pengiriman tepat waktu',industry:process.argv[4]||'logistik',mood:(process.argv[5]||'modern trustworthy').split(',')};
  const seed=+process.argv[6]||7;
  const t0=Date.now();const specs=await LG.gen(br,seed,12);console.log('gen ms',Date.now()-t0,specs.length);
  let cells='';
  for(const sp of specs){
    try{const sc=LG.lock(sp,br,sp.lay);cells+=`<div class=c>${LG.svg(sc,{w:300,bg:'#fff'})}<small>${sp.id} ${sp.m.fam} q${sp.q} ${sp.f[0]}/${sp.f[1]} ${sp.cs} ${sp.wc} ${sp.lay}</small></div>`;}
    catch(e){cells+=`<div class=c>ERR ${sp.id} ${e.message}</div>`;console.log(e.stack)}
  }
  fs.writeFileSync('/tmp/v11/out/gen.html',`<meta charset=utf8><style>body{margin:8px;background:#e9ecef;font:10px sans-serif}.g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.c{background:#fff;padding:10px;border-radius:6px;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:170px}svg{max-width:100%;height:auto}small{color:#666;margin-top:6px}</style><div class=g>${cells}</div>`);
})();
