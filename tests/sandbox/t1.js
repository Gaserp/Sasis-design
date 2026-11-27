const LG=require('./lgnode')();
(async()=>{
  const f=await LG.load('montserrat',700);
  const T=LG.text(f,'Sasis Design',64,{track:0.02});
  console.log('text',T.w.toFixed(1),T.capH.toFixed(1),T.cm.length, LG.bboxCm(T.cm).map(v=>v.toFixed(1)).join(','));
  console.log(LG.hex(...LG.rgb('#2563eb')), LG.fromLch(0.6,0.2,260), LG.contrast('#fff','#2563eb').toFixed(2), LG.cmyk('#2563eb'));
  const sc=LG.scene(100,100,LG.fit([LG.L(LG.g.ring(50,50,40,20),'p'),LG.L(LG.g.poly([[10,10],[90,10],[50,80]],8),'s')],100),{p:'#2563eb',s:'#f59e0b',i:'#111'});
  console.log(LG.svg(sc,{w:100}).slice(0,300));
})();
