import { createRequire } from 'module';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const b = await chromium.launch({ args: ['--font-render-hinting=none'] }); const p = await b.newPage({viewport:{width:390,height:844}});
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
const H=async n=>{const h=await p.evaluate(()=>(document.querySelector('header.top').offsetHeight+document.querySelector('#app').scrollHeight));console.log(n.padEnd(22),h,h<=844?'fits':'SCROLLS');await p.screenshot({path:'/tmp/t/f-'+n+'.png'})};
await p.goto(new URL('../index.html',import.meta.url).href+'');await p.waitForTimeout(300);await H('home');
for(const k of ['v60','v60iced','aeropress','apiced','apconc','apcold','moccamaster','frenchpress','fpcold','chemex','kalita','moka']){await p.evaluate(k=>location.hash='recipe-'+k,k);await p.waitForTimeout(250);await H(k+'-setup');
 await p.click('.stages button[data-p=brew]');await p.waitForTimeout(150);await H(k+'-brew');
 await p.click('.stages button[data-p=result]');await p.waitForTimeout(150);
 await p.evaluate(()=>{for(const [id,v] of [['sl-flavor',-2],['sl-strength',-1],['sl-finish',1]]){const e=document.querySelector('#'+id);e.value=v;e.dispatchEvent(new Event('input'))}});await H(k+'-result');}
for(const h of ['suggestions','my-brews','log']){await p.evaluate(h=>location.hash=h,h);await p.waitForTimeout(250);await H(h)}
console.log('ERR',errs);await b.close();
