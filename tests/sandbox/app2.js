// regresi mode lama + viewer read-only.  node app2.js [min]
const {chromium}=require('playwright');const {start}=require('./appsrv.js');
const MIN=process.argv.includes('min');
(async()=>{
  const {srv,port}=await start({min:MIN});const base='http://127.0.0.1:'+port+'/';
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
  const ctx=await b.newContext({viewport:{width:1360,height:860},deviceScaleFactor:1});
  const errs=[];let p=await ctx.newPage();
  p.on('console',m=>{const t=m.text();if(m.type()==='error'&&!/Failed to load resource|net::ERR|supabase|ERR_/.test(t))errs.push('console.error: '+t.slice(0,300))});p.on('pageerror',e=>errs.push('pageerror: '+e.message.slice(0,400)));
  const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
  const wf=(fn,t,arg)=>p.waitForFunction(fn,arg,{timeout:t||60000});
  await p.goto(base);await wf(()=>window.LG&&window.__lgReady===1,30000);await p.waitForTimeout(400);
  // Flow
  await p.evaluate(()=>{plNewProject('flow')});await p.waitForTimeout(300);
  ok(await p.evaluate(()=>state.mode==='flow'&&document.getElementById('lgRoot')===null||document.getElementById('lgRoot').hidden),'Flow: Studio tidak tampil');
  await p.evaluate(()=>{$('#flowInput').value='[start] Mulai\nPeriksa stok?\n  ya: Kemas\n  tidak: Order ke supplier\n[end] Selesai';generateFlow()});await p.waitForTimeout(500);
  const nFlow=await p.evaluate(()=>els().length);ok(nFlow>=5,'Flow: generate flowchart ('+nFlow+' elemen)');
  await p.evaluate(()=>{state.selection=[els()[0].id]});await p.keyboard.press('Delete');await p.waitForTimeout(200);
  ok((await p.evaluate(()=>els().length))===nFlow-1,'Flow: tombol Delete tetap menghapus elemen (pintasan tidak diblokir)');
  await p.keyboard.press('Control+z');await p.waitForTimeout(300);
  ok((await p.evaluate(()=>els().length))===nFlow,'Flow: Ctrl+Z mengembalikan elemen');
  await p.click('#exportBtn');await p.waitForTimeout(300);
  ok(await p.evaluate(()=>document.getElementById('mExport').classList.contains('show')),'Flow: tombol Ekspor membuka modal Ekspor bawaan');
  await p.evaluate(()=>closeM('mExport'));
  // Gudang
  await p.click('.mode-tab[data-mode=warehouse]');await p.waitForTimeout(600);
  ok(await p.evaluate(()=>state.mode==='warehouse'),'tab Gudang: pindah mode (proyek baru karena Flow berisi)');
  await p.evaluate(()=>{addElCenter('rack');addElCenter('rack')});await p.waitForTimeout(300);
  ok((await p.evaluate(()=>els().length))>=2,'Gudang: tambah rak');
  await p.evaluate(()=>{const d=sanitizeProjectData(JSON.parse(JSON.stringify(snapshotData())));if(d.an&&d.an.lg)throw new Error('lg bocor ke mode lain')});
  ok(true,'Gudang: data logo tidak ikut tersimpan di mode lain');
  // Rumah
  await p.click('.mode-tab[data-mode=house]');await p.waitForTimeout(600);
  ok(await p.evaluate(()=>state.mode==='house'),'tab Rumah: pindah mode');
  // 3D toggle di mode non-logo
  await p.click('#view3dBtn');await p.waitForTimeout(1500);
  ok(await p.evaluate(()=>typeof V3!=='undefined'&&V3.open===true),'tombol 3D bawaan tetap berfungsi di mode Rumah');
  await p.click('#view3dBtn');await p.waitForTimeout(300);
  // Proyek saya
  await p.evaluate(()=>plOpenLib());await p.waitForTimeout(400);
  ok(await p.evaluate(()=>document.querySelectorAll('#lpGrid .lp-card').length>=2),'Proyek saya menampilkan proyek lama ('+await p.evaluate(()=>document.querySelectorAll('#lpGrid .lp-card').length)+')');
  await p.evaluate(()=>closeM('mLib'));
  // Logo → viewer read-only
  await p.click('.mode-tab[data-mode=logo]');await p.waitForTimeout(600);
  await p.fill('#lgName','Arunika Clinic');await p.selectOption('#lgInd','kesehatan');await p.click('#lgGo');
  await wf(()=>LG.D().step==='concepts'&&document.querySelectorAll('.lg-cc').length>=8,120000);
  await p.click('.lg-cc:nth-child(1) .lg-btn.p');await wf(()=>LG.D().step==='refine'&&document.querySelector('#lgPrev svg'),60000);
  await p.evaluate(()=>{SD.viewer={token:'tes',access:'view',ready:true,title:'Arunika'};render()});await p.waitForTimeout(600);
  const ro=await p.evaluate(()=>({steps:[...document.querySelectorAll('.lg-st')].map(b=>b.dataset.v),step:LG.D().step,edit:!!document.querySelector('[data-act=refine],[data-act=dlboard],[data-act=boardshots],[data-act=gen]'),ro:document.getElementById('lgRoot').classList.contains('lg-ro')}));
  ok(JSON.stringify(ro.steps)==='["kit","mockup"]'&&ro.step==='kit'&&!ro.edit&&ro.ro,'Viewer read-only: hanya Brand Kit + Mockup, tanpa tombol edit/unduh ('+JSON.stringify(ro)+')');
  await p.screenshot({path:'/tmp/v11/out/app2_ro.png'});
  const before=await p.evaluate(()=>JSON.stringify(LG.D()));
  await p.evaluate(()=>{LG.commit(true)});ok((await p.evaluate(()=>JSON.stringify(LG.D())))===before,'Viewer read-only: commit tidak mengubah data');
  console.log('ERRORS:',errs.length?JSON.stringify(errs,null,1):'none');if(errs.length)process.exitCode=1;
  await b.close();srv.close();
})().catch(e=>{console.log('FAIL',e&&e.stack||e);process.exit(1)});
