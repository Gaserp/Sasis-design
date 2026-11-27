(async()=>{
 try{
  const C=window.__CFG||{};
  await LG.T3.load();
  const br={name:'Sasis Fulfillment',tagline:'Gudang & pengiriman tepat waktu',industry:'logistik',mood:['modern','trustworthy']};
  const specs=await LG.gen(br,7,12), sp=specs[C.i||0];
  const t0=performance.now(); let last='';
  const r=await LG.pack(sp,br,{mockup:C.mockup!==false, mockupIds:C.ids||['cards','mug'], mockupPx:[640,420], mockupN:6, onProgress:(f,l)=>{last=(f*100|0)+'% '+l}});
  const ms=Math.round(performance.now()-t0);
  await fetch('/__put/pack.zip',{method:'POST',body:r.blob});
  window.__info={ms,count:r.count,kb:Math.round(r.blob.size/1024),last};
  window.__done=true;
 }catch(e){window.__fail=String(e&&e.stack||e)}
})();
