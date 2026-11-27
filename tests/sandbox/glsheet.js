(async()=>{
 try{
  const C=window.__CFG||{}, t0=performance.now();
  await LG.T3.load();
  const br=C.br||{name:'Sasis Fulfillment',tagline:'Gudang & pengiriman tepat waktu',industry:'logistik',mood:['modern','trustworthy']};
  const specs=await LG.gen(br,7,12), sp=specs[C.i||0]||specs[0];
  const A=LG.T3.assets(sp,br);
  const W=C.W||600,H=C.H||400,N=C.N||8, ids=C.scenes||LG.T3.SCENES.map(s=>s.id);
  const st=new LG.T3.Studio(null,{});
  const wrap=document.createElement('div'); wrap.style.cssText='display:grid;grid-template-columns:repeat('+(C.cols||2)+','+W+'px);gap:4px;background:#222;width:max-content';
  document.body.style.margin='0'; document.body.appendChild(wrap); window.__log=[];
  for(const id of ids){
    try{
      const def=LG.T3.sceneById(id), v=Object.assign({},(C.vars||{})[id]||{}); const t1=performance.now();
      const rig=LG.T3.make(THREE,def,A,v); if(C.orbit){rig.setOrbit(C.orbit[0],C.orbit[1],C.orbit[2]);}
      const cv=await st.full(rig,W,H,N); const out=document.createElement('canvas'); out.width=W;out.height=H; out.getContext('2d').drawImage(cv,0,0); out.style.cssText='display:block;width:'+W+'px;height:'+H+'px'; wrap.appendChild(out);
      window.__log.push(id+':'+Math.round(performance.now()-t1)+'ms');
    }catch(e){window.__log.push(id+' ERR '+String(e&&e.stack||e).slice(0,300)); const d=document.createElement('div'); d.style.cssText='color:#f88;font:12px monospace;width:'+W+'px;height:'+H+'px;overflow:hidden'; d.textContent=id+' '+e; wrap.appendChild(d);}
  }
  window.__info={ms:Math.round(performance.now()-t0),spec:sp.id};
  window.__done=true;
 }catch(e){window.__fail=String(e&&e.stack||e)}
})();
