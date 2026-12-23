import {createRequire} from 'module';const require=createRequire('/opt/node22/lib/node_modules/');
const {chromium}=require('playwright');
const b=await chromium.launch({ args: ['--font-render-hinting=none'] });const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const k=process.argv[2]||'v60';
await p.goto(new URL('../index.html',import.meta.url).href+'#recipe-'+k);await p.waitForTimeout(300);
await p.click('.stages [data-p=brew]');await p.click('#gdgo');await p.click('#gnx');await p.click('#gstart');await p.waitForTimeout(+(process.argv[3]||3000));
await p.screenshot({path:'/tmp/t/bs-'+k+'.png'});
console.log('H',await p.evaluate(()=>document.querySelector('header').offsetHeight+document.querySelector('#app').scrollHeight),'errs',errs);await b.close();
