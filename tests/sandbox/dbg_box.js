(async()=>{
 try{
  await LG.T3.load();
  const br={name:'Sasis Fulfillment',tagline:'Gudang & pengiriman tepat waktu',industry:'logistik',mood:['modern','trustworthy']};
  const specs=await LG.gen(br,7,12), A=LG.T3.assets(specs[0],br);
  const F=LG.T3.boxFaces(THREE,A,{w:30,h:17,d:22,tape:'brand',ink:'black'});
  document.body.style.background='#444'; 
  for(const k of ['front','top']){const c=F[k].map.image; c.style.cssText='display:block;width:900px;margin:4px'; document.body.appendChild(c);}
  window.__done=true;
 }catch(e){window.__fail=String(e&&e.stack||e)}
})();
