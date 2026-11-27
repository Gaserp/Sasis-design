// build2.js — tahap 2 (v11): pasang Logo & Brand Studio ke dist/index.html dan tulis dist/lg.js
const fs=require('fs'),zlib=require('zlib'),crypto=require('crypto');
const H=(a,b)=>crypto.createHash(a).update(b).digest('hex');
const die=m=>{console.error('BUILD2 FAILED: '+m);process.exit(1)};
const LGSHA='784103585b91c6d384ea737f8036e881aff26bad9da20c7679527c43bae70144';
const PRE="(function(){try{var k='af4-autosave',r=localStorage.getItem(k);if(r&&r.slice(0,80).indexOf('\"mode\":\"logo\"')>-1){var gi=Storage.prototype.getItem,si=Storage.prototype.setItem,h=document.documentElement;window.__lgHold=r;h.classList.add('lg-hold');Storage.prototype.getItem=function(a){return this===localStorage&&a===k&&window.__lgHold?null:gi.apply(this,arguments)};Storage.prototype.setItem=function(a,b){if(this===localStorage&&a===k&&window.__lgHold)return;return si.apply(this,arguments)};window.__lgRel=function(){Storage.prototype.getItem=gi;Storage.prototype.setItem=si;window.__lgHold=null;h.classList.remove('lg-hold')};setTimeout(function(){if(window.__lgHold&&!window.__lgReady)window.__lgRel()},12000)}}catch(e){}})();";
const STY='html.lg-hold #startScreen{display:none!important}';
const NEED=[["DEFAULT_LAYERS"],["KNOWN_TYPES"],["LIB"],["MODE"],["PL"],["PL_DEFNAME"],["PL_P"],["SD"],["TPL"],["dl"],["lsGet"],["plApply"],["plDownload"],["plFileName"],["plIndex"],["plModeClick"],["plNewProject"],["plPutData"],["plReadFile"],["plRenderLib"],["plRenderStart"],["plSet"],["plStartAction"],["plThumbNow"],["pushHistory"],["render"],["sanitizeProjectData"],["scheduleAutosave"],["sdFitSoon"],["state"],["toast"],["updateHdrBadge"],["updateStatus"]];
const L1=s=>Buffer.from(s,'utf8').toString('latin1');
// 1. lg.js dari potongan brotli di folder lg/
let names;try{names=fs.readdirSync('lg').filter(f=>f.endsWith('.bin')).sort()}catch(e){die('folder lg tidak ada: '+e.message)}
if(!names.length)die('folder lg kosong');
const parts=names.map(f=>{const b=fs.readFileSync('lg/'+f);console.log('lg/'+f,b.length,H('sha1',b));return b});
let js;try{js=zlib.brotliDecompressSync(Buffer.concat(parts))}catch(e){die('lg brotli: '+e.message)}
const jsha=H('sha256',js);console.log('lg.js',js.length,jsha);
if(jsha!==LGSHA)die('lg.js sha256 tidak cocok');
// 2. dist/index.html (hasil build.js)
const raw=fs.readFileSync('dist/index.html');let html=raw.toString('latin1');
console.log('b2 html masuk',raw.length,H('sha256',raw));
if(/\/lg\.js\?v=/.test(html))die('index.html sudah memuat lg.js (build2 jalan dua kali?)');
const cnt=re=>(html.match(re)||[]).length,miss=[];
for(const [n] of NEED){const e=n.replace(/\$/g,'\\$');
  const f=cnt(new RegExp('function\\s+'+e+'\\s*\\(','g')),v=cnt(new RegExp('(?:^|[;,{}\\s)])(?:const|let|var)\\s+'+e+'\\s*=','g'))+cnt(new RegExp(',\\s*'+e+'\\s*=(?!=)','g'));
  if(!(f||v))miss.push(n)}
console.log('b2 pengenal induk hilang:',miss.length?miss.join(','):'tidak ada');
if(miss.length)die('pengenal aplikasi induk tidak ditemukan: '+miss.join(','));
const last=re=>{let m,r=-1;re.lastIndex=0;while((m=re.exec(html)))r=m.index;return r};
const pre='<style>'+STY+'</style><script>'+L1(PRE)+'</script>';
const tag='<script defer src="/lg.js?v='+LGSHA.slice(0,12)+'"></script>';
// 2a. kepala: tepat setelah <head>
let how;const hm=/<head(?:\s[^>]*)?>/i.exec(html);
if(hm){const at=hm.index+hm[0].length;html=html.slice(0,at)+pre+html.slice(at);how='head'}
else{const m2=/<html(?:\s[^>]*)?>/i.exec(html);if(m2){const at=m2.index+m2[0].length;html=html.slice(0,at)+pre+html.slice(at);how='html'}else{html=pre+html;how='awal'}}
// 2b. ekor: sebelum </body> terakhir
let how2;let bi=last(/<\/body\s*>/gi);
if(bi>=0){html=html.slice(0,bi)+tag+html.slice(bi);how2='body'}else{const hi=last(/<\/html\s*>/gi);if(hi>=0){html=html.slice(0,hi)+tag+html.slice(hi);how2='html'}else{html+=tag;how2='akhir'}}
const out=Buffer.from(html,'latin1');
if(out.length!==raw.length+Buffer.byteLength(pre,'utf8')+tag.length)die('panjang hasil tidak sesuai');
const i1=html.indexOf('window.__lgHold'),i2=html.indexOf('/lg.js?v='),i3=html.search(/<script>\s*['"]use strict['"]/);
console.log('b2 pasang: kepala=',how,'ekor=',how2,'| pra-skrip@',i1,'aplikasi@',i3,'lg.js@',i2);
if(!(i1>-1&&i2>-1&&(i3<0||i1<i3)&&(i3<0||i2>i3)))die('urutan skrip salah');
fs.writeFileSync('dist/index.html',out);fs.writeFileSync('dist/lg.js',js);
const rep={ver:'v11',lg:{bytes:js.length,sha256:jsha,chunks:names.length},html:{in:{bytes:raw.length,sha256:H('sha256',raw)},out:{bytes:out.length,sha256:H('sha256',out)}},inject:{head:how,tail:how2}};
fs.writeFileSync('dist/lg-build.json',JSON.stringify(rep)+'\n');
console.log('b2 selesai',JSON.stringify(rep));
