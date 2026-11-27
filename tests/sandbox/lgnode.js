// loader: gabungkan src/e*.js menjadi satu modul LG untuk Node
const fs=require('fs'),path=require('path');
module.exports=function(){
  const dir='/tmp/v11/src';
  const files=fs.readdirSync(dir).filter(f=>/^e\d.*\.js$/.test(f)).sort();
  let code='const LG={};\n'+files.map(f=>fs.readFileSync(path.join(dir,f),'utf8')).join('\n')+'\nreturn LG;';
  const ot=require('opentype.js');
  globalThis.__LG_CFG={ot,loadBuf:async(id,w)=>{const b=fs.readFileSync(path.join('/tmp/v11/lab/fonts',id+'-latin-'+w+'-normal.woff'));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}};
  return new Function(code)();
};
