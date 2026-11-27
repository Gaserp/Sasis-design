const acorn=require('/tmp/v11/lab/node_modules/acorn'),fs=require('fs');
const html=fs.readFileSync('/tmp/v11/base.html','utf8');
const m=/<script>([\s\S]*?)<\/script>/.exec(html);const hs=m[1];
const hp=acorn.parse(hs,{ecmaVersion:'latest',sourceType:'script',allowReturnOutsideFunction:true});
const top={};const addPat=(p,k)=>{if(!p)return;if(p.type==='Identifier')top[p.name]=k;else if(p.type==='ObjectPattern')p.properties.forEach(q=>addPat(q.value||q.argument,k));else if(p.type==='ArrayPattern')p.elements.forEach(q=>addPat(q,k));else if(p.type==='AssignmentPattern')addPat(p.left,k);else if(p.type==='RestElement')addPat(p.argument,k)};
for(const n of hp.body){if(n.type==='FunctionDeclaration')top[n.id.name]='fn';else if(n.type==='VariableDeclaration')n.declarations.forEach(d=>addPat(d.id,n.kind));else if(n.type==='ClassDeclaration')top[n.id.name]='class'}
console.log('host top-level decls:',Object.keys(top).length,'; script len',hs.length,'; body nodes',hp.body.length);
// lg bundle: free identifier usage
const lg=fs.readFileSync('/tmp/v11/lab/www/lg.js','utf8');const lp=acorn.parse(lg,{ecmaVersion:'latest',sourceType:'script'});
const decl=new Set(),used=new Map();
const walk=(n,par)=>{if(!n||typeof n.type!=='string')return;
 switch(n.type){case 'FunctionDeclaration':case 'FunctionExpression':case 'ArrowFunctionExpression':if(n.id)decl.add(n.id.name);n.params.forEach(p=>pat(p));break;case 'VariableDeclarator':pat(n.id);break;case 'ClassDeclaration':case 'ClassExpression':if(n.id)decl.add(n.id.name);break;case 'CatchClause':if(n.param)pat(n.param);break}
 if(n.type==='Identifier'){const p=par;let skip=false;if(p&&((p.type==='MemberExpression'&&p.property===n&&!p.computed)||(p.type==='Property'&&p.key===n&&!p.computed&&!p.shorthand)||(p.type==='MethodDefinition'&&p.key===n)||(p.type==='LabeledStatement')||(p.type==='BreakStatement')||(p.type==='ContinueStatement')))skip=true;if(!skip)used.set(n.name,(used.get(n.name)||0)+1)}
 for(const k in n){if(k==='type'||k==='start'||k==='end')continue;const v=n[k];if(Array.isArray(v))v.forEach(x=>walk(x,n));else if(v&&typeof v.type==='string')walk(v,n)}};
const pat=p=>{if(!p)return;if(p.type==='Identifier')decl.add(p.name);else if(p.type==='ObjectPattern')p.properties.forEach(q=>pat(q.value||q.argument));else if(p.type==='ArrayPattern')p.elements.forEach(pat);else if(p.type==='AssignmentPattern')pat(p.left);else if(p.type==='RestElement')pat(p.argument)};
walk(lp,null);
const need=[...used.keys()].filter(k=>top[k]&&!decl.has(k)).sort();
console.log('NEED',need.length,JSON.stringify(need));
// also host names that are declared by lg too (shadow) but intentionally used: check s3 specifically
const s3=fs.readFileSync('/tmp/v11/src/s3_app.js','utf8');const s3n=need.filter(k=>new RegExp('\\b'+k.replace(/\$/g,'\\$')+'\\b').test(s3));
console.log('in s3',s3n.length);
fs.writeFileSync('/tmp/v11/rel/need.json',JSON.stringify({need,kinds:Object.fromEntries(need.map(k=>[k,top[k]]))}));
console.log(need.map(k=>k+':'+top[k]).join(' '));
