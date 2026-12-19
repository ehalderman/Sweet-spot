import {createRequire} from 'module';const require=createRequire('/opt/node22/lib/node_modules/');
const {chromium}=require('playwright');
const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.addInitScript(()=>{if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('mygrind.v1',JSON.stringify({brews:[],prof:{methods:['v60','espresso'],grinders:['Niche Zero'],done:1,roast:'light',ts:Date.now()}}))}});
const U=(process.env.U||new URL('../index.html',import.meta.url).href)+'#'; // serve over http for fonts: U=http://localhost:8765/index.html
const shot=async(n)=>{await p.waitForTimeout(500);await p.screenshot({path:`/tmp/t/es-${n}.png`})};
await p.goto(U+'suggestions');await shot('1-list');
await p.goto(U+'method-espresso');await shot('2-method');
await p.goto(U+'recipe-espresso');await shot('3-setup');
// pick coffee
await p.fill('#in-cf','Espresso Blend');await p.waitForTimeout(300);await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await p.waitForTimeout(300);await shot('3b-setup-coffee');
await p.click('.stages button[data-p="shot"]');await shot('4-shot');
await p.click('#go');await p.waitForTimeout(2500);await shot('5-running');
await p.click('#go');await p.waitForTimeout(1200);await shot('6-taste');
// time wheel set: simulate user set 22 s via keyboard
await p.evaluate(()=>{const e=document.querySelector('#sl-flavor');e.value=-1;e.dispatchEvent(new Event('input'))});await p.waitForTimeout(300);await shot('6b-taste-adv');
await p.click('#again2');await p.waitForTimeout(800);await shot('7-after-again');
// second shot: own timing
await p.click('#ownt');await p.waitForTimeout(500);
await p.evaluate(()=>{const e=document.querySelector('#sl-flavor');e.value=0;e.dispatchEvent(new Event('input'))});
await p.click('#tolog');await p.waitForTimeout(800);await shot('8-brew');
const id=await p.evaluate(()=>location.hash);console.log(id);
await p.goto(U+'dial-'+id.slice(6));await shot('9-dial');
await p.goto(U+'recipe-espresso');await shot('10-setup-next-day');
await p.goto(U+'my-brews');await shot('11-my');
await p.goto(U+'home');await shot('12-home');
await p.goto(U+'log');await p.click('button[data-m="espresso"]');await p.click('.stages button[data-p="recipe"]');await shot('13-log-recipe');
await p.click('.stages button[data-p="taste"]');await shot('14-log-taste');
// svart warning
await p.goto(U+'recipe-espresso');await p.selectOption('#in-g','Wilfa Svart');await shot('15-svart');
console.log(JSON.stringify(errs));
console.log(await p.evaluate(()=>JSON.stringify(JSON.parse(localStorage.getItem('mygrind.v1')).brews.map(b=>({c:b.coffee,g:b.grind,d:b.dose,w:b.water,t:b.target,s:b.shot,f:b.taste.flavor,n:b.next,u:b.useNext,sw:b.sweet})))));
await p.setViewportSize({width:375,height:667});await p.goto(U+'recipe-flatwhite');await p.click('#mkshot');await p.waitForTimeout(300);await shot('16-se-setup');await p.click('.stages button[data-p="shot"]');await shot('17-se-shot');await p.click('#ownt');await shot('18-se-taste');
await b.close();
