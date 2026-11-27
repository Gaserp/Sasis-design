const R=p=>require('path').join(__dirname,'..',p);
// index.html terbaca (dapat dibuka offline): base.html + injeksi pra-skrip & lg.js relatif
const fs=require('fs');
const base=fs.readFileSync(R('app/base.html'),'utf8');
const pre=fs.readFileSync(R('logo/src/pre.js'),'utf8').replace(/\s+$/,'');
const STY='html.lg-hold #startScreen{display:none!important}';
const hm=/<head(?:\s[^>]*)?>/i.exec(base); if(!hm) throw new Error('no <head>');
const at=hm.index+hm[0].length;
let h=base.slice(0,at)+'<style>'+STY+'</style><script>'+pre+'</script>'+base.slice(at);
const bi=h.toLowerCase().lastIndexOf('</body>'); if(bi<0) throw new Error('no </body>');
h=h.slice(0,bi)+'<script defer src="lg.js"></script>\n'+h.slice(bi);
fs.mkdirSync(R('dist'),{recursive:true});
fs.writeFileSync(R('dist/index.html'),h);
fs.copyFileSync(R('build/lg.js'),R('dist/lg.js'));
console.log('index.html',Buffer.byteLength(h),'lg.js',fs.statSync(R('dist/lg.js')).size);
