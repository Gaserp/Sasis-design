// uji Studio berdiri sendiri (tanpa aplikasi induk): node studio1.js [mockup]
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root='/tmp/v11/lab/www';const mime={'.html':'text/html','.js':'text/javascript','.woff':'font/woff','.png':'image/png','.json':'application/json'};
const srv=http.createServer((q,s)=>{let u=decodeURIComponent(q.url.split('?')[0]);let f=path.join(root,u);try{const st=fs.statSync(f);if(st.isDirectory())f=path.join(f,'index.html');s.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)}catch(e){s.writeHead(404);s.end('nf')}});
const VARS=':root{--accent:#4f46e5;--accent-h:#4338ca;--accent-soft:#eef2ff;--success:#10b981;--danger:#ef4444;--warning:#f59e0b;--bg:#f8fafc;--panel:#fff;--panel-2:#f1f5f9;--canvas:#fbfbfd;--border:#e5e7eb;--border-2:#d1d5db;--text:#111827;--text-2:#4b5563;--text-3:#9ca3af;--shadow-sm:0 1px 2px rgba(15,23,42,.04);--shadow:0 1px 3px rgba(15,23,42,.08);--shadow-lg:0 10px 40px -8px rgba(15,23,42,.22);--font-mono:Menlo,monospace}html,body{height:100%;margin:0;background:#f8fafc;font-family:-apple-system,"Segoe UI",system-ui,sans-serif}';
(async()=>{
  const want=(process.argv[2]||'').split(',');await new Promise(r=>srv.listen(0,r));const port=srv.address().port;
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
  const p=await b.newPage({viewport:{width:1360,height:860},deviceScaleFactor:1});
  p.on('console',m=>{const t=m.text();if(!/GPU stall|GL Driver/.test(t))console.log('console:',t.slice(0,300))});p.on('pageerror',e=>console.log('pageerror:',e.message.slice(0,400)));
  await p.goto('http://127.0.0.1:'+port+'/harness.html');
  const shot=async n=>{await p.screenshot({path:'/tmp/v11/out/st_'+n+'.png'});console.log('shot',n)};
  const wait=async(fn,t)=>{await p.waitForFunction(fn,null,{timeout:t||120000})};
  await p.evaluate(v=>{const s=document.createElement('style');s.textContent=v;document.head.appendChild(s);document.body.style.cssText='margin:0;background:#f8fafc;color:#111';LG.injectCSS();const r=document.createElement('section');r.id='lgRoot';document.body.appendChild(r);r.style.setProperty('--lg-top','0px');LG.mount(r);const d=LG.D();Object.assign(d.br,{name:'Sasis Fulfillment',tagline:'Gudang & pengiriman tepat waktu',industry:'logistik',mood:['modern','trustworthy']});LG.render();},VARS);
  await shot('1_brief');
  // generate
  await p.evaluate(()=>{window.__g=LG.doGen()});await wait(()=>LG.D().step==='concepts'&&document.querySelectorAll('.lg-cc').length>=8);await p.waitForTimeout(400);await shot('2_concepts');
  // favorit + mirip
  await p.click('.lg-cc:nth-child(2) [data-act=fav]');await p.waitForTimeout(100);
  // pilih
  await p.click('.lg-cc:nth-child(1) .lg-btn.p');await wait(()=>LG.D().step==='refine'&&document.querySelector('#lgPrev svg'));await p.waitForTimeout(600);await shot('3_refine');
  for(const v of ['v','m','e','a']){await p.click('#lgViews [data-v='+v+']');await p.waitForTimeout(500);await shot('3_refine_'+v);}
  await p.click('#lgViews [data-v=h]');await p.click('#lgBgs [data-v=dark]');await p.waitForTimeout(400);await shot('3_refine_dark');await p.click('#lgBgs [data-v=light]');
  // edit: pilih palet, ganti keluarga
  await p.click('.lg-pb:nth-child(4)');await p.waitForTimeout(500);await shot('3_refine_pal');
  await p.selectOption('#lgSide [data-f="m.fam"]','mono');await p.waitForTimeout(700);await shot('3_refine_mono');
  // kit
  await p.click('[data-act=go][data-v=kit].lg-btn');await wait(()=>document.querySelector('#lgBoard img'));await p.waitForTimeout(800);await shot('4_kit');
  if(want.includes('mockup')){
    await p.click('[data-act=go][data-v=mockup].lg-btn');await wait(()=>!document.querySelector('#lgVB')&&document.querySelector('#lgView canvas'),200000);await p.waitForTimeout(6000);await shot('5_mockup');
    await p.click('.lg-sc[data-id=mug]');await p.waitForTimeout(9000);await shot('5_mockup_mug');
  }
  await p.evaluate(()=>LG.go('export'));await p.waitForTimeout(500);await shot('6_export');
  console.log('step',await p.evaluate(()=>LG.D().step));
  await b.close();srv.close();
})().catch(e=>{console.log('FAIL',e&&e.stack||e);process.exit(1)});
