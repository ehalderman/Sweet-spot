import {createRequire} from 'module';const require=createRequire('/opt/node22/lib/node_modules/');
const {chromium}=require('playwright');const b=await chromium.launch({ args: ['--font-render-hinting=none'] });
const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{if(sessionStorage.getItem('x'))return;sessionStorage.setItem('x',1);localStorage.setItem('mygrind.v1',JSON.stringify({brews:[{id:'b1',ts:Date.now(),method:'v60',dose:15,water:250,grind:'20',coffee:'Test',roaster:'Friedhats',rating:4}],prof:{methods:['v60'],grinders:[],done:1,ts:1}}))});
await p.goto(''+new URL('../index.html',import.meta.url).href+'#brew-b1');await p.waitForTimeout(500);
console.log(await p.evaluate(()=>location.hash+' '+document.querySelector('#app').innerText.slice(0,200)));await p.click('#del');await p.waitForTimeout(200);await p.screenshot({path:'/tmp/t/del.png'});
await p.click('.modal [data-a="0"]');console.log('after keep',await p.evaluate(()=>[!!document.querySelector('.modal'),location.hash]));
await p.click('#del');await p.click('.modal [data-a="1"]');await p.waitForTimeout(400);console.log('after delete',await p.evaluate(()=>[location.hash,JSON.parse(localStorage.getItem('mygrind.v1')).brews.length]));
console.log(errs);await b.close();
