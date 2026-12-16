import { createRequire } from 'module';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const b = await chromium.launch(); const p = await b.newPage({viewport:{width:390,height:844}});
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto(new URL('../index.html',import.meta.url).href+'');await p.waitForTimeout(300);await p.screenshot({path:'s0.png'});
await p.click('text=Brew suggestions');await p.waitForTimeout(200);await p.click('text=Simple AeroPress');await p.waitForTimeout(300);
await p.screenshot({path:'s1.png'});
await p.click('.stages button[data-p=brew]');await p.waitForTimeout(200);await p.click('#go');await p.waitForTimeout(300);
for(let i=0;i<6;i++)await p.click('#sk');await p.waitForTimeout(2000);
console.log('result visible', await p.isVisible('#p-result'));
await p.screenshot({path:'s2.png'});
await p.click('.stages button[data-p=brew]');await p.waitForTimeout(200);await p.screenshot({path:'s3.png'});
for (const h of ['my-brews','log','suggestions']){await p.evaluate(h=>location.hash=h,h);await p.waitForTimeout(200)}
console.log('ERR',errs);await b.close();
