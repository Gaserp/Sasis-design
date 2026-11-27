(async()=>{
 try{
  const C=window.__CFG||{};
  await LG.T3.load();
  const br={name:'Sasis Fulfillment',tagline:'Gudang & pengiriman tepat waktu',industry:'logistik',mood:['modern','trustworthy']};
  const specs=await LG.gen(br,7,12), sp=specs[C.i||0];
  await LG.loadAll(LG.need2(sp)).catch(()=>0);
  const A=LG.T3.assets(sp,br);
  const t0=performance.now(); const svg=LG.board(sp,br,A,{}); window.__ms=Math.round(performance.now()-t0);
  const blob=new Blob([svg],{type:'image/svg+xml'}), url=URL.createObjectURL(blob);
  const img=new Image(); img.style.cssText='display:block;width:1200px'; img.src=url; await img.decode();
  document.body.style.margin='0'; document.body.appendChild(img);
  window.__info={svgKB:Math.round(svg.length/1024),ms:window.__ms,spec:sp.id,fonts:sp.f.join(',')};
  window.__done=true;
 }catch(e){window.__fail=String(e&&e.stack||e)}
})();
