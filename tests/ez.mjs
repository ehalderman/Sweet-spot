import {createRequire} from 'module';const require=createRequire('/opt/node22/lib/node_modules/');
const {chromium}=require('playwright');
const b=await chromium.launch({ args: ['--font-render-hinting=none'] });const p=await b.newPage({viewport:{width:375,height:667}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
for(const k of ['frenchpress','v60','aeropress','moccamaster','phin']){
await p.goto(new URL('../index.html',import.meta.url).href+'#easy-'+k);await p.waitForTimeout(200);
const fits=await p.evaluate(()=>{const a=document.querySelector('#app');return a.scrollHeight<=a.clientHeight+2});
await p.click('#ez-go');let n=0;while(n<30){if(await p.$('#ez-st')){await p.click('#ez-st');continue}if(!await p.$('#ez-nx'))break;await p.click('#ez-nx');n++}
const tips=[];for(const t of ['weak','bitter','good']){await p.click(`.ezf button[data-k="${t}"]`);tips.push(await p.textContent('.eztip'))}
console.log(k,'fits',fits,'steps',n,tips);
}
await p.goto(new URL('../index.html',import.meta.url).href+'#easy-frenchpress');
console.log(errs);await b.close();
