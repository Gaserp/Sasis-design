// server lokal: base.html + injeksi (skrip awal + lg.js) — dipakai uji integrasi
const http=require('http'),fs=require('fs'),path=require('path');
const root='/tmp/v11/lab/www';const mime={'.html':'text/html','.js':'text/javascript','.woff':'font/woff','.png':'image/png','.json':'application/json'};
const CFG='<script>window.__LG_CFG={fontUrl:function(id,w){return "/fonts/"+id+"-latin-"+w+"-normal.woff"},otUrls:["/node_modules/opentype.js/dist/opentype.min.js"],threeUrl:"/node_modules/three/build/three.min.js"};</script>';
exports.inject=function(html,opt){opt=opt||{};const pre=fs.readFileSync('/tmp/v11/src/pre.js','utf8');
 const cfg=CFG;const _unused='<script>window.__LG_CFG={fontUrl:function(id,w){return "/fonts/"+id+"-latin-"+w+"-normal.woff"},otUrls:["/node_modules/opentype.js/dist/opentype.min.js"],threeUrl:"/node_modules/three/build/three.min.js"};</script>';
 html=html.replace('<head>','<head><style>html.lg-hold #startScreen{display:none!important}</style><script>'+pre+'</script>'+(opt.nocfg?'':cfg));
 html=html.replace('</body>',(opt.min?'<script defer src="/lg.min.js"></script>':'<script defer src="/lg.js"></script>')+'</body>');return html;};
exports.start=function(opt){opt=opt||{};const DIST=process.env.LGDIST||opt.dist;const base=fs.readFileSync(opt.base||process.env.LGBASE||'/tmp/v11/base.html','utf8');
 const srv=http.createServer((q,s)=>{let u=decodeURIComponent(q.url.split('?')[0]);
  if(DIST){const cfg=CFG;const f0=u==='/'||u==='/index.html'?DIST+'/index.html':DIST+u;try{if(fs.statSync(f0).isFile()){if(f0.endsWith('index.html')){s.writeHead(200,{'content-type':'text/html; charset=utf-8'});s.end(fs.readFileSync(f0,'utf8').replace('<head>','<head>'+cfg));return}s.writeHead(200,{'content-type':mime[path.extname(f0)]||'application/octet-stream'});fs.createReadStream(f0).pipe(s);return}}catch(e){}}
  if(u==='/'||u==='/index.html'){s.writeHead(200,{'content-type':'text/html; charset=utf-8'});s.end(opt.plain?base:exports.inject(base,opt));return}
  let f=path.join(root,u);try{const st=fs.statSync(f);if(st.isDirectory())f=path.join(f,'index.html');s.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)}catch(e){s.writeHead(404);s.end('nf')}});
 return new Promise(r=>srv.listen(0,()=>r({srv,port:srv.address().port})));};
