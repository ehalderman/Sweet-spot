import {createRequire} from 'module';const require=createRequire('/opt/node22/lib/node_modules/');
const {chromium}=require('playwright');const b=await chromium.launch({ args: ['--font-render-hinting=none'] });const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));const U=new URL('../index.html',import.meta.url).href+'#';
for(const k of ['phinsua','phincoco','phinsalt','phinegg']){
await p.goto(U+'recipe-'+k);await p.reload();await p.waitForTimeout(300);await p.click('.stages [data-p=result]');
const ids=await p.evaluate(()=>[...document.querySelectorAll('#p-result input[type=range]')].map(e=>e.id));
await p.evaluate(ids=>{const a=document.getElementById(ids[0]);a.value=2;a.dispatchEvent(new Event('input'));const c=document.getElementById(ids[1]);c.value=-1;c.dispatchEvent(new Event('input'))},ids);
await p.waitForTimeout(100);console.log(k,ids,'\n ',(await p.evaluate(()=>document.querySelector('#p-result').innerText)).replace(/\n+/g,' | ').slice(-420));
const btn=await p.$('#p-result button:has-text("Use next time")');if(btn){await btn.click();await p.waitForTimeout(150);await p.goto(U+'recipes');await p.goto(U+'recipe-'+k);await p.reload();await p.waitForTimeout(300);
console.log('  after use:',await p.evaluate(()=>document.querySelector('#in-d').value+'g/'+document.querySelector('#in-w').value+'ml | '+(document.querySelector('#facts')?.innerText||'').replace(/\n/g,' ').slice(0,90)))}}
console.log('errs',errs);await b.close();
