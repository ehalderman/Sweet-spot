import {createRequire} from 'module';const require=createRequire('/opt/node22/lib/node_modules/');
const {chromium}=require('playwright');
const b=await chromium.launch({ args: ['--font-render-hinting=none'] });const p=await b.newPage({viewport:{width:390,height:844}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const U=new URL('../index.html',import.meta.url).href+'#';
for(const k of ['v60','v60iced','aeropress','apiced','apconc','apcold','moccamaster','frenchpress','fpcold','chemex','kalita','moka']){
 await p.goto(U+'recipe-'+k);await p.waitForTimeout(250);await p.click('.stages button[data-p="brew"]');await p.click('#gdgo');await p.click('#gnx');await p.click('#gstart');await p.waitForTimeout(1200);
 const h=await p.evaluate(()=>(document.querySelector('header.top').offsetHeight+document.querySelector('#app').scrollHeight));console.log(k.padEnd(12),h,h>844?'SCROLLS':'fits')}
console.log('errs',errs);await b.close();
