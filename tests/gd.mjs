import {createRequire} from 'module';const require=createRequire('/opt/node22/lib/node_modules/');
const {chromium}=require('playwright');
const b=await chromium.launch({ args: ['--font-render-hinting=none'] });const p=await (await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(new URL('../index.html',import.meta.url).href+'#log');await p.waitForTimeout(300);
await p.click('.stages [data-p=setup]');await p.selectOption('#f-grinder','Wilfa Svart');await p.waitForTimeout(300);
await p.evaluate(()=>document.querySelector('details.hint').open=true);await p.waitForTimeout(200);
await p.screenshot({path:'/tmp/t/gd.png'});console.log(await p.evaluate(()=>document.querySelector('details.hint').innerText));
console.log('errs',errs);await b.close();
