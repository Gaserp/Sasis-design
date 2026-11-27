// gabungkan logo/src/*.js -> build/lg.js (IIFE, window.LG)
const fs=require('fs'),path=require('path');
const dir=path.join(__dirname,'..','logo','src');const files=fs.readdirSync(dir).filter(f=>/^[es]\d.*\.js$/.test(f)).sort((a,b)=>(a[0]===b[0]?0:a[0]==='e'?-1:1)||parseInt(a.slice(1))-parseInt(b.slice(1)));
const code='(function(){\n"use strict";\nconst LG={};\n'+files.map(f=>'/* ---- '+f+' ---- */\n'+fs.readFileSync(path.join(dir,f),'utf8')).join('\n')+'\nwindow.LG=LG;\n})();\n';
fs.mkdirSync(path.join(__dirname,'..','build'),{recursive:true});fs.writeFileSync(path.join(__dirname,'..','build','lg.js'),code);console.log('bundle',files.join(','),code.length);
