// uji viewer interaktif: node glinteract.js out_prefix
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root='/tmp/v11/lab/www';const mime={'.html':'text/html','.js':'text/javascript','.woff':'font/woff','.png':'image/png','.json':'application/json'};
const srv=http.createServer((q,s)=>{let u=decodeURIComponent(q.url.split('?')[0]);let f=path.join(root,u);try{const st=fs.statSync(f);if(st.isDirectory())f=path.join(f,'index.html');s.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)}catch(e){s.writeHead(404);s.end('nf')}});
(async()=>{
  const out=process.argv[2]||'/tmp/v11/out/vw';
  await new Promise(r=>srv.listen(0,r));const port=srv.address().port;
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
  const p=await b.newPage({viewport:{width:900,height:600},deviceScaleFactor:1});
  p.on('console',m=>{const t=m.text();if(!/GPU stall|GL Driver/.test(t))console.log('console:',t.slice(0,300))});p.on('pageerror',e=>console.log('pageerror:',e.message.slice(0,400)));
  await p.goto('http://127.0.0.1:'+port+'/harness.html');
  await p.evaluate(async()=>{
    await LG.T3.load();
    const br={name:'Sasis Fulfillment',tagline:'Gudang & pengiriman tepat waktu',industry:'logistik',mood:['modern','trustworthy']};
    const specs=await LG.gen(br,7,12), A=LG.T3.assets(specs[0],br);
    document.body.innerHTML='<div id="h" style="width:900px;height:600px;position:relative"></div>';
    const v=new LG.Viewer(document.getElementById('h'),{N:12}); await v.init(A); window.__v=v; v.onProgress=p=>{window.__p=p}; v.setScene('mug',{});
  });
  const wait=async()=>{for(let i=0;i<200;i++){const pr=await p.evaluate(()=>window.__p);if(pr>=1)return;await p.waitForTimeout(250)}};
  await wait(); await p.screenshot({path:out+'_1.png'});
  const cv=await p.$('canvas');const bb=await cv.boundingBox();
  await p.mouse.move(bb.x+450,bb.y+300);await p.mouse.down();await p.mouse.move(bb.x+300,bb.y+260,{steps:6});await p.mouse.up();
  await p.mouse.wheel(0,-200);
  await p.waitForTimeout(400); await wait(); await p.screenshot({path:out+'_2.png'});
  console.log('orbit',JSON.stringify(await p.evaluate(()=>window.__v.orbit())));
  await p.evaluate(()=>{window.__p=0;window.__v.setVar('color','brand')}); await wait(); await p.screenshot({path:out+'_3.png'});
  const t0=Date.now(); const info=await p.evaluate(async()=>{const A=window.__v.A; const c=await LG.render3D(A,'cards',{finish:'foil'},null,960,640,16); return c.toDataURL('image/jpeg',.8).length}); console.log('export ok',info,(Date.now()-t0)+'ms');
  const th=await p.evaluate(async()=>{const A=window.__v.A,o=[];await LG.thumbs3D(A,240,160,(id,u)=>o.push(id+':'+u.length),['cards','box'],3);return o}); console.log('thumbs',th.join(' '));
  await b.close();srv.close();
})();
