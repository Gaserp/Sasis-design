const {chromium}=require('playwright');
(async()=>{const [,,inp,out,w,h]=process.argv;const b=await chromium.launch();const p=await b.newPage({viewport:{width:+(w||1000),height:+(h||700)},deviceScaleFactor:1});await p.goto('file://'+inp);await p.waitForTimeout(200);await p.screenshot({path:out,fullPage:true});await b.close();})();
