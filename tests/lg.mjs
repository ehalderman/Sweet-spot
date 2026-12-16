import { createRequire } from 'module';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const b = await chromium.launch(); const p = await b.newPage({viewport:{width:390,height:844}});
await p.goto(new URL('../index.html',import.meta.url).href+'#log');await p.waitForTimeout(300);
await p.selectOption('#f-grinder','Wilfa Svart');await p.waitForTimeout(300);
console.log('log+dial',await p.evaluate(()=>(document.querySelector('header.top').offsetHeight+document.querySelector('#app').scrollHeight)));await p.screenshot({path:'lg.png'});await b.close();
