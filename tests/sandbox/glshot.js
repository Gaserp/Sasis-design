// jalankan skrip di harness (server lokal) dengan WebGL SwiftShader. usage: node glshot.js script.js out.png [w h]
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root='/tmp/v11/lab/www';
const mime={'.html':'text/html','.js':'text/javascript','.woff':'font/woff','.png':'image/png','.json':'application/json'};
const srv=http.createServer((q,s)=>{if(q.method==='POST'&&q.url.startsWith('/__put/')){const fn=path.basename(decodeURIComponent(q.url.slice(7)));const ws=fs.createWriteStream('/tmp/v11/out/'+fn);q.pipe(ws);ws.on('finish',()=>{s.writeHead(200);s.end('ok')});return;}let u=decodeURIComponent(q.url.split('?')[0]);let f=path.join(root,u);try{const st=fs.statSync(f);if(st.isDirectory())f=path.join(f,'index.html');s.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)}catch(e){s.writeHead(404);s.end('nf')}});
(async()=>{
  const [,,script,out,w,h]=process.argv;
  await new Promise(r=>srv.listen(0,r));const port=srv.address().port;
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
  const p=await b.newPage({viewport:{width:+(w||1200),height:+(h||800)},deviceScaleFactor:1});
  p.on('console',m=>{const t=m.text();if(!/GPU stall|GL Driver/.test(t))console.log('console:',t.slice(0,300))});p.on('pageerror',e=>console.log('pageerror:',e.message.slice(0,400)));
  if(process.env.GLCFG)await p.addInitScript('window.__CFG='+process.env.GLCFG);
  await p.goto('http://127.0.0.1:'+port+'/harness.html');
  await p.addScriptTag({content:fs.readFileSync(script,'utf8')});
  const t0=Date.now();
  try{await p.waitForFunction(()=>window.__done===true||window.__fail,null,{timeout:+(process.env.TMO||280000)});}catch(e){console.log('timeout')}
  console.log('elapsed',((Date.now()-t0)/1000).toFixed(1)+'s', JSON.stringify(await p.evaluate(()=>({fail:window.__fail||null,log:window.__log,info:window.__info||null}))).slice(0,1200));
  await p.screenshot({path:out});
  await b.close();srv.close();
})();
