const fs=require('fs'),zlib=require('zlib'),crypto=require('crypto');
const R='/tmp/v11/rel';const H=(a,b)=>crypto.createHash(a).update(b).digest('hex');
const js=fs.readFileSync('/tmp/v11/lab/www/lg.min.js');const sha=H('sha256',js);
const br=zlib.brotliCompressSync(js,{params:{[zlib.constants.BROTLI_PARAM_QUALITY]:11,[zlib.constants.BROTLI_PARAM_LGWIN]:24,[zlib.constants.BROTLI_PARAM_SIZE_HINT]:js.length,[zlib.constants.BROTLI_PARAM_MODE]:zlib.constants.BROTLI_MODE_TEXT}});
if(!zlib.brotliDecompressSync(br).equals(js))throw new Error('roundtrip');
const CH=3800;fs.rmSync(R+'/lg',{recursive:true,force:true});fs.mkdirSync(R+'/lg',{recursive:true});
const man=[];for(let i=0,k=0;i<br.length;i+=CH,k++){const b=br.subarray(i,i+CH);const n=String(k).padStart(2,'0')+'.bin';fs.writeFileSync(R+'/lg/'+n,b);man.push({file:'src/lg/'+n,size:b.length,sha:H('sha1',b)})}
fs.writeFileSync(R+'/lg_manifest.json',JSON.stringify(man));
const pre=fs.readFileSync('/tmp/v11/src/pre.js','utf8').replace(/\s+$/,'');if(/[^\x20-\x7e\n]/.test(pre))throw new Error('pre non-ascii');if(/<\/script/i.test(pre))throw new Error('pre has </script');
const need=JSON.parse(fs.readFileSync(R+'/need.json','utf8')).need.map(n=>[n]);
let t=fs.readFileSync(R+'/build2.tpl.js','utf8');
t=t.split('__LGSHA__').join(sha).split('__PRE__').join(JSON.stringify(pre)).split('__NEED__').join(JSON.stringify(need));
fs.writeFileSync(R+'/build2.js',t);
const vj=JSON.parse(fs.readFileSync(R+'/vercel.json.old','utf8'));vj.buildCommand='node build.js && node build2.js';
vj.headers.push({source:'/lg.js',headers:[{key:'Cache-Control',value:'public, max-age=31536000, immutable'}]});
fs.writeFileSync(R+'/vercel.json',JSON.stringify(vj)+'\n');
console.log('lg.min',js.length,'sha256',sha);console.log('brotli',br.length,'chunks',man.length);console.log('build2.js',t.length,'sha1',H('sha1',t));console.log('vercel.json',fs.statSync(R+'/vercel.json').size,H('sha1',fs.readFileSync(R+'/vercel.json')));
