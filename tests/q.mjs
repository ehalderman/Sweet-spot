import { createRequire } from 'module';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const b = await chromium.launch(); const p = await b.newPage({viewport:{width:390,height:844}});
await p.goto(new URL('../index.html',import.meta.url).href+'#recipe-aeropress');await p.waitForTimeout(300);
console.log(await p.evaluate(()=>[...document.querySelectorAll('#app > *, #p-setup > *')].map(e=>e.tagName+'#'+e.id+'.'+e.className+' '+JSON.stringify(e.getBoundingClientRect().toJSON())+' mt:'+getComputedStyle(e).marginTop).join('\n')));
await b.close();
