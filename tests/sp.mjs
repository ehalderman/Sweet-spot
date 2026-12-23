// Opening animation: cup, arrow slides up, app behind it. Shown once per visit, a tap skips it, calm version for reduced motion.
import {createRequire} from 'module';const require=createRequire('/opt/node22/lib/node_modules/');
const {chromium}=require('playwright');const b=await chromium.launch();
const url=new URL('../index.html',import.meta.url).href+'?splash#home';let bad=0;const ok=(v,m)=>{console.log((v?'ok   ':'FAIL ')+m);if(!v)bad++};const errs=[];
const open=async o=>{const p=await (await b.newContext({viewport:{width:390,height:844},...o})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(url);return p};
const here=p=>p.evaluate(()=>!!document.getElementById('splash')),gone=(p,ms)=>p.waitForFunction(()=>!document.getElementById('splash'),null,{timeout:ms}).then(()=>true,()=>false);
let p=await open({});ok(await here(p),'shows on the first load');
ok(await p.evaluate(()=>document.querySelectorAll('#splash .sp-cup path').length===2&&!!document.querySelector('#splash .sp-ar').getAttribute('d')),'draws the cup and the arrow');
ok(await gone(p,8000),'goes away by itself');ok(await p.evaluate(()=>!document.body.style.background&&!document.documentElement.style.background),'page background is back to normal');
ok(await p.evaluate(()=>/Log a/.test(document.querySelector('#app').innerText)),'the app is behind it');
await p.reload();ok(!await here(p),'does not show again in the same visit');
p=await open({});await p.evaluate(()=>document.getElementById('splash')?.click());ok(await gone(p,1200),'a tap skips it');
p=await open({reducedMotion:'reduce'});ok(await p.evaluate(()=>document.querySelector('.sp-ar').getAttribute('stroke-width')<60),'reduced motion: the logo stands still');ok(await gone(p,4000),'reduced motion: goes away');
ok(!errs.length,'no page errors '+errs.join(' | '));await b.close();process.exit(bad?1:0);
