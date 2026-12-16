import {createRequire} from 'module';const require=createRequire('/opt/node22/lib/node_modules/');
const {chromium}=require('playwright');const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(new URL('../index.html',import.meta.url).href+'?splash#home');const T=[250,450,560,700,850,1000,1150,1350];let last=0;
for(const t of T){await p.waitForTimeout(t-last);last=t;await p.screenshot({path:`/tmp/t/s2-${t}.png`})}
await p.waitForTimeout(300);console.log('gone',await p.evaluate(()=>!document.getElementById('splash')),'errs',errs);await b.close();
