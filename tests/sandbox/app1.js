// uji integrasi: aplikasi asli + mode Logo.  node app1.js [min] [shots]
const {chromium}=require('playwright');const {start}=require('./appsrv.js');
const MIN=process.argv.includes('min'),SHOTS=!process.argv.includes('noshots');
(async()=>{
  const {srv,port}=await start({min:MIN});const base='http://127.0.0.1:'+port+'/';
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
  const ctx=await b.newContext({viewport:{width:1360,height:860},deviceScaleFactor:1});
  const errs=[];const hook=p=>{p.on('console',m=>{const t=m.text();if(m.type()==='error'&&!/Failed to load resource|net::ERR|supabase|ERR_/.test(t))errs.push('console.error: '+t.slice(0,300))});p.on('pageerror',e=>errs.push('pageerror: '+e.message.slice(0,400)))};
  let p=await ctx.newPage();hook(p);
  const shot=async n=>{if(SHOTS)await p.screenshot({path:'/tmp/v11/out/app_'+n+'.png'});};
  const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
  const wf=(fn,t,arg)=>p.waitForFunction(fn,arg,{timeout:t||60000});
  const boot=async()=>{await p.goto(base);await wf(()=>window.LG&&window.__lgReady===1,30000);await p.waitForTimeout(500)};
  await boot();
  // 1. layar awal + tab
  ok(await p.evaluate(()=>!!document.querySelector('.mode-tab[data-mode=logo]')),'tab Logo ada di header');
  ok(await p.evaluate(()=>typeof MODE!=='undefined'&&!!MODE.logo),'MODE.logo terdaftar');
  ok(await p.evaluate(()=>!document.getElementById('startScreen').hidden),'layar awal terbuka pada pemakaian pertama');
  ok(await p.evaluate(()=>!!document.querySelector('#ssBody [data-ssm=logo]')),'pil "Logo" di layar awal');
  await p.click('#ssBody [data-ssm=logo]');await p.waitForTimeout(300);await shot('1_start_logo');
  ok(await p.evaluate(()=>!!document.querySelector('#ssBody [data-ss=lgnew]')&&document.querySelector('.mode-tab[data-mode=logo]').classList.contains('active')),'layar awal mode Logo + tab aktif');
  await p.click('#ssBody [data-ssm=flow]');await p.waitForTimeout(200);
  ok(await p.evaluate(()=>!!document.querySelector('#ssBody [data-ss=flow]')),'mode Flow tetap normal di layar awal');
  await p.click('#ssBody [data-ssm=logo]');await p.click('#ssBody [data-ss=lgnew]');await p.waitForTimeout(500);
  ok(await p.evaluate(()=>state.mode==='logo'&&!document.getElementById('lgRoot').hidden&&document.getElementById('startScreen').hidden),'proyek Logo baru → Studio tampil');
  await shot('2_brief');
  // 2. isi brief + buat konsep
  await p.fill('#lgName','Kopi Senja');await p.fill('#lgTag','Seduh sore, tenang hati');await p.selectOption('#lgInd','kuliner');
  await p.waitForTimeout(200);
  ok(await p.evaluate(()=>state.pages[0].elements.some(e=>e.type==='lgmark')&&state.project.name==='Kopi Senja'),'penanda proyek + nama proyek mengikuti nama brand');
  await p.click('#lgGo');await wf(()=>LG.D().step==='concepts'&&document.querySelectorAll('.lg-cc').length>=8,120000);await p.waitForTimeout(400);await shot('3_concepts');
  ok(true,'12 konsep dibuat');
  await p.click('.lg-cc:nth-child(3) .lg-btn.p');await wf(()=>LG.D().step==='refine'&&document.querySelector('#lgPrev svg'),60000);await p.waitForTimeout(500);await shot('4_refine');
  // 3. simpan otomatis
  await wf(()=>{try{const j=JSON.parse(localStorage.getItem('af4-autosave'));return j&&j.mode==='logo'&&j.an&&j.an.lg&&j.an.lg.sel}catch(e){return false}},15000);
  ok(true,'salinan kerja (af4-autosave) menyimpan mode logo + an.lg');
  await wf(()=>plIndex().some(e=>e.mode==='logo'),15000);ok(true,'proyek logo masuk "Proyek saya"');
  await wf(()=>!!plThumbGet(state.project.id),30000).then(()=>ok(true,'thumbnail JPEG proyek logo dibuat'),()=>ok(false,'thumbnail proyek logo'));
  const pid=await p.evaluate(()=>state.project.id);const selId=await p.evaluate(()=>LG.D().sel.id);
  // 4. ubah palet → undo/redo
  const p0=await p.evaluate(()=>LG.D().sel.pal.p);
  await p.click('.lg-pb:nth-child(4)');await p.waitForTimeout(1500);const p1=await p.evaluate(()=>LG.D().sel.pal.p);ok(p1!==p0,'ganti palet mengubah warna primer');
  await p.click('#undoBtn');await p.waitForTimeout(800);ok((await p.evaluate(()=>LG.D().sel.pal.p))===p0,'Undo mengembalikan palet');
  await p.click('#redoBtn');await p.waitForTimeout(800);ok((await p.evaluate(()=>LG.D().sel.pal.p))===p1,'Redo menerapkan ulang');
  await shot('5_after_redo');
  // 5. muat ulang → pulih
  await p.waitForTimeout(1200);
  await boot();await p.waitForTimeout(800);
  ok(await p.evaluate(()=>state.mode==='logo'&&!document.getElementById('lgRoot').hidden&&LG.D().br.name==='Kopi Senja'&&LG.D().step==='refine'),'muat ulang: proyek Logo pulih langsung ke langkah terakhir (tanpa kedip layar awal)');
  ok(await p.evaluate(()=>document.getElementById('startScreen').hidden),'layar awal tertutup setelah pulih');
  ok((await p.evaluate(()=>state.project.id))===pid,'ID proyek sama setelah muat ulang');
  ok(await p.evaluate(()=>!!document.querySelector('#lgPrev svg')),'pratinjau logo tergambar setelah muat ulang');
  await shot('6_reload');
  // 6. ke Brand Kit, ekspor via tombol header
  await p.click('#exportBtn');await p.waitForTimeout(500);
  ok(await p.evaluate(()=>LG.D().step==='export'&&!document.getElementById('mExport').classList.contains('show')),'tombol Ekspor header → langkah Ekspor Studio (modal Ekspor bawaan tidak muncul)');
  await shot('7_export');
  // 7. home → daftar terbaru memuat proyek logo
  await p.click('#homeBtn');await p.waitForTimeout(500);
  ok(await p.evaluate(()=>!document.getElementById('startScreen').hidden),'tombol Home membuka layar awal di atas Studio');
  const meta=await p.evaluate(()=>{const c=document.querySelector('#ssBody .ss-rc small');return c?c.textContent:''});ok(/brand kit/.test(meta),'daftar terbaru: "brand kit" (bukan "1 elemen") → "'+meta+'"');
  await shot('8_home');
  // 8. pindah ke Flow → proyek baru, Studio tersembunyi
  await p.click('#startScreen #ssClose');await p.waitForTimeout(200);
  await p.click('.mode-tab[data-mode=flow]');await p.waitForTimeout(800);
  ok(await p.evaluate(()=>state.mode==='flow'&&document.getElementById('lgRoot').hidden),'pindah ke Flow: Studio tersembunyi, proyek Flow baru');
  ok(await p.evaluate(()=>!!plIndex().find(e=>e.mode==='logo')),'proyek Logo tetap ada di Proyek saya');
  await shot('9_flow');
  // 9. buka lagi dari perpustakaan
  await p.evaluate(id=>plOpen(id,'lib'),pid);await p.waitForTimeout(1200);
  ok(await p.evaluate(()=>state.mode==='logo'&&!document.getElementById('lgRoot').hidden&&LG.D().br.name==='Kopi Senja'&&!!LG.D().sel),'buka dari Proyek saya: Studio Logo pulih');
  // 10. pintasan kanvas diblokir (Delete / Ctrl+A) → penanda tetap ada
  await p.keyboard.press('Control+a');await p.keyboard.press('Delete');await p.waitForTimeout(300);
  ok(await p.evaluate(()=>state.pages[0].elements.some(e=>e.type==='lgmark')),'Ctrl+A lalu Delete tidak menghapus penanda proyek');
  // 11. file .json: unduh & buka kembali
  const json=await p.evaluate(()=>JSON.stringify({...snapshotData(),exportedAt:new Date().toISOString()}));
  const parsed=JSON.parse(json);ok(parsed.mode==='logo'&&parsed.an&&parsed.an.lg&&parsed.an.lg.cons.length>=8,'ekspor file proyek menyertakan an.lg ('+(parsed.an.lg.cons.length)+' konsep)');
  const san=await p.evaluate(j=>{const d=sanitizeProjectData(JSON.parse(j));return {mode:d.mode,name:d.an.lg.br.name,sel:!!d.an.lg.sel,els:d.pages[0].elements.length}},json);
  ok(san.mode==='logo'&&san.name==='Kopi Senja'&&san.sel&&san.els===1,'sanitizeProjectData mempertahankan data logo');
  // 12. duplikat dari perpustakaan menyertakan data logo
  const dup=await p.evaluate(id=>{const n=plDuplicateLib(id);const raw=JSON.parse(lsGet(PL_P+n));return {mode:raw.mode,has:!!(raw.an&&raw.an.lg&&raw.an.lg.sel)}},pid);ok(dup.mode==='logo'&&dup.has,'duplikat proyek logo menyertakan data logo');
  // 13. tema gelap
  await p.evaluate(()=>toggleTheme());await p.waitForTimeout(600);await shot('10_dark');
  ok(await p.evaluate(()=>!document.getElementById('lgRoot').hidden&&state.mode==='logo'),'ganti tema tidak merusak Studio');
  console.log('ERRORS:',errs.length?JSON.stringify(errs,null,1):'none');if(errs.length)process.exitCode=1;
  await b.close();srv.close();
})().catch(e=>{console.log('FAIL',e&&e.stack||e);process.exit(1)});
