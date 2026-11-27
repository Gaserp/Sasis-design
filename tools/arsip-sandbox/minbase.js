const fs=require('fs');const {minify}=require('/tmp/v11/lab/node_modules/terser');
(async()=>{const html=fs.readFileSync('/tmp/v11/base.html','utf8');const m=/<script>([\s\S]*?)<\/script>/.exec(html);
const r=await minify(m[1],{compress:true,mangle:true});if(r.error)throw r.error;
const out=html.slice(0,m.index)+'<script>'+r.code+'</script>'+html.slice(m.index+m[0].length);
fs.writeFileSync('/tmp/v11/rel/base.min.html',out);console.log('script',m[1].length,'->',r.code.length,'| html',html.length,'->',out.length);})().catch(e=>{console.error(e);process.exit(1)});
