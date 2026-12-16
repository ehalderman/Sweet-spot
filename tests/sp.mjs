import {createRequire} from 'module';const require=createRequire('/opt/node22/lib/node_modules/');
const {chromium}=require('playwright');const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(new URL('../index.html',import.meta.url).href+'?splash#home');
for(const t of [450,750,1000,1300,1700]){await p.waitForTimeout(t-(globalThis.last||0));globalThis.last=t;await p.screenshot({path:`/tmp/t/sp-${t}.png`})}
console.log('gone',await p.evaluate(()=>!document.getElementById('splash')));
await p.reload();await p.waitForTimeout(200);console.log('second load skipped',await p.evaluate(()=>!document.getElementById('splash')));
console.log('errs',errs);await b.close();
