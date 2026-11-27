(async()=>{
 try{
  const t0=performance.now();
  await LG.T3.load(); window.__info={three:THREE.REVISION};
  const br={name:'Sasis Fulfillment',tagline:'Gudang & pengiriman tepat waktu',industry:'logistik',mood:['modern','trustworthy']};
  const specs=await LG.gen(br,7,12); window.__specs=specs;
  const sp=specs[+(new URLSearchParams(location.search).get('i')||0)]||specs[0];
  const A=LG.T3.assets(sp,br);
  const st=new LG.T3.Studio(null,{}); 
  const def=LG.T3.sceneById('cards'); const rig=LG.T3.make(THREE,def,A,{});
  const W=+(window.__W||900),H=+(window.__H||600),N=+(window.__N||16);
  const cv=await st.full(rig,W,H,N);
  document.body.appendChild(cv); cv.style.cssText='display:block;width:'+W+'px;height:'+H+'px';
  window.__info={three:THREE.REVISION,ms:Math.round(performance.now()-t0),spec:sp.id+' '+sp.m.fam,fl:st.fl};
  window.__done=true;
 }catch(e){window.__fail=String(e&&e.stack||e)}
})();
