import {createRequire} from 'module';const require=createRequire('/opt/node22/lib/node_modules/');
const {chromium}=require('playwright');
const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(new URL('../index.html',import.meta.url).href+'#log');await p.waitForTimeout(500);
await p.click('#mseg button[data-m="v60"]');
await p.fill('#f-roaster','Fried');await p.waitForTimeout(150);await p.click('#f-roaster ~ .cbx button >> nth=0');await p.waitForTimeout(150);
await p.click('#f-coffee');await p.waitForTimeout(150);await p.click('#f-coffee ~ .cbx button >> nth=0');await p.waitForTimeout(200);
const st=async()=>p.evaluate(()=>({on:[...document.querySelectorAll('#rseg .on')].map(b=>b.dataset.r),av:[...document.querySelectorAll('#rseg .av')].map(b=>b.dataset.r),h:document.querySelector('#roh').textContent,t:document.querySelector('#f-temp').value,src:document.querySelector('#psrc').textContent,tmh:document.querySelector('#tmh').textContent,H:(document.querySelector('header.top').offsetHeight+document.querySelector('#app').scrollHeight)}));
console.log('friedhats',await st());
await p.screenshot({path:'/tmp/t/ro1.png'});
await p.click('#rseg button[data-r="espresso"]');await p.waitForTimeout(150);console.log('espresso',await st());
await p.click('.stages button[data-p="taste"]');
await p.evaluate(()=>{const r=document.querySelectorAll('#tq input[type=range]');r[1].value=1;r[1].dispatchEvent(new Event('input',{bubbles:true}))});await p.waitForTimeout(100);
console.log('adv',await p.textContent('#adv'));
await p.click('#sv');await p.waitForTimeout(400);console.log('saved',p.url().split('#')[1],await p.textContent('.dl'));
// new log same coffee -> roast remembered
await p.goto(new URL('../index.html',import.meta.url).href+'#home');await p.goto(new URL('../index.html',import.meta.url).href+'#log');await p.waitForTimeout(400);
console.log('relog',await st());
// dark roast coffee name
await p.click('.cx >> nth=0');await p.fill('#f-roaster','TUKA');await p.waitForTimeout(150);await p.click('#f-roaster ~ .cbx button >> nth=0');
await p.fill('#f-coffee','Forest Blend Dark');await p.waitForTimeout(150);await p.click('#f-coffee ~ .cbx button >> nth=0');await p.waitForTimeout(200);console.log('tuka dark',await st());
await p.goto(new URL('../index.html',import.meta.url).href+'#recipe-v60');await p.waitForTimeout(400);
await p.selectOption('#in-ro','dark');await p.waitForTimeout(100);console.log('recipe',await p.textContent('#facts'),await p.evaluate(()=>(document.querySelector('header.top').offsetHeight+document.querySelector('#app').scrollHeight)));
await p.screenshot({path:'/tmp/t/ro2.png'});
console.log('errs',errs);await b.close();
