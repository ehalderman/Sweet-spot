import {createRequire} from 'module';const require=createRequire('/opt/node22/lib/node_modules/');
const {chromium}=require('playwright');const b=await chromium.launch({ args: ['--font-render-hinting=none'] });const p=await (await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));const U=new URL('../index.html',import.meta.url).href+'#';
const H=()=>p.evaluate(()=>document.querySelector('header').offsetHeight+document.querySelector('#app').scrollHeight);
await p.goto(U+'method-phin');await p.waitForTimeout(300);console.log(await p.evaluate(()=>document.querySelector('#app').innerText.replace(/\n+/g,' | ')),'H',await H());
await p.screenshot({path:'/tmp/t/ph-method.png'});
for(const k of ['phin','phinsua','phinegg','phincoco','phinsalt']){await p.goto(U+'recipe-'+k);await p.waitForTimeout(250);
 const f=await p.evaluate(()=>document.querySelector('#facts').innerText+' || '+(document.querySelector('#prep')?.textContent||'').replace(/\n/g,' / '));const h1=await H();
 if(await p.$('.stages [data-p=brew]')){await p.click('.stages [data-p=brew]');await p.click('#gdgo');await p.click('#gnx');await p.click('#gstart')}await p.evaluate(()=>{});await p.waitForTimeout(300);const h2=await H();
 console.log(k,h1,h2,f)}
await p.goto(U+'recipe-phin');await p.waitForTimeout(200);await p.click('.stages [data-p=brew]');await p.screenshot({path:'/tmp/t/ph-0.png'});
console.log('errs',errs);await b.close();
