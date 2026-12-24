import {createRequire} from 'module';const require=createRequire('/opt/node22/lib/node_modules/');
const {chromium}=require('playwright');
const b=await chromium.launch({ args: ['--font-render-hinting=none'] });const p=await b.newPage({viewport:{width:390,height:844}});
const errs=[];p.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,3).join(' | ')));
const U=new URL('../index.html',import.meta.url).href+'#';
await p.goto(U+'suggestions');await p.waitForTimeout(300);await p.screenshot({path:'/tmp/t/dv0.png'});
for(const k of ['chemex','kalita','moka']){await p.goto(U+'recipe-'+k);await p.waitForTimeout(300);
 console.log(k,await p.textContent('#facts'));
 await p.click('.stages button[data-p="brew"]');await p.click('#gdgo');await p.click('#gnx');await p.click('#gstart');
 await p.waitForTimeout(1200);for(let i=0;i<(k==='moka'?1:4);i++){if(await p.isVisible('#gnx'))await p.click('#gnx');await p.waitForTimeout(400)}await p.waitForTimeout(k==='moka'?22000:1500);
 await p.screenshot({path:`/tmp/t/dv-${k}.png`});}
console.log('errs',errs);await b.close();
