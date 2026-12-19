import {createRequire} from 'module';const require=createRequire('/opt/node22/lib/node_modules/');
const {chromium}=require('playwright');const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
const U=new URL('../index.html',import.meta.url).href+'#';const k=process.argv[2]||'aeropress';
await p.goto(U+'recipe-'+k);await p.waitForTimeout(300);await p.screenshot({path:'/tmp/t/rs-setup.png'});
await p.click('.stages button[data-p=brew]');await p.waitForTimeout(150);await p.screenshot({path:'/tmp/t/rs-brew.png'});
await p.click('.stages button[data-p=result]');await p.waitForTimeout(150);
await p.evaluate(()=>{for(const [id,v] of [['sl-flavor',-2],['sl-strength',-1],['sl-finish',1]]){const e=document.querySelector('#'+id);e.value=v;e.dispatchEvent(new Event('input'))}});
await p.screenshot({path:'/tmp/t/rs-result.png',fullPage:false});
await b.close();
