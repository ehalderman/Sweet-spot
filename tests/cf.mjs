// one coffee picker (21 Dec): roasters as headers with coffees under them; unknown coffee opens a pop-up (roaster, name, roast)
import {createRequire} from 'module';const require=createRequire('/opt/node22/lib/node_modules/');
const {chromium}=require('playwright');const br=await chromium.launch();
const p=await (await br.newContext({viewport:{width:390,height:844},deviceScaleFactor:2})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
let fail=0;const ok=(c,m)=>{console.log((c?'ok ':'FAIL ')+m);if(!c)fail=1};
const B=process.env.U||'http://localhost:8766/index.html';
await p.goto(B+'#log');await p.waitForTimeout(400);
ok(!(await p.isVisible('#f-roaster')),'Add a brew has no roaster field');
const order=await p.evaluate(()=>{const lp=document.querySelector('.lp[data-p=coffee]');const t=lp.innerText.toLowerCase();return [t.indexOf('coffee'),t.indexOf('roast'),t.indexOf('method')]});
ok(order[0]<order[1]&&order[1]<order[2],'Coffee, then Roast, then Method');
await p.fill('#f-coffee','badeta');await p.waitForTimeout(200);
ok(await p.isVisible('#f-coffee ~ .cbx .cgh'),'roaster header in list');await p.screenshot({path:'/tmp/t/cf1.png'});
await p.click('#f-coffee ~ .cbx button.cgi >> nth=0');await p.waitForTimeout(200);
ok(/Badeta/.test(await p.textContent('#rhint2'))&&/Badeta/.test(await p.inputValue('#f-roaster')),'picking a coffee sets its roaster');
await p.fill('#f-coffee','Moonwalk Blend');await p.waitForTimeout(200);await p.click('#f-coffee ~ .cbx button.add');await p.waitForTimeout(300);
ok(await p.isVisible('.ncm'),'new coffee pop-up');ok(await p.inputValue('#nc-c')==='Moonwalk Blend','name prefilled');
await p.click('.ncm button[type=submit]');ok(/roaster/i.test(await p.textContent('#nc-m')),'asks for roaster');
await p.fill('#nc-r','Tiny Roasters');await p.keyboard.press('Escape');await p.click('#nc-ro [data-r=medium]');await p.screenshot({path:'/tmp/t/cf2.png'});await p.click('.ncm button[type=submit]');await p.waitForTimeout(300);
ok(!(await p.isVisible('.ncm')),'pop-up closes');ok(await p.inputValue('#f-roaster')==='Tiny Roasters','roaster set from pop-up');
ok(await p.evaluate(()=>document.querySelector('#rseg [data-r=medium]').classList.contains('on')),'roast set from pop-up');
// recipe setup order
await p.goto(B+'#recipe-v60');await p.reload();await p.waitForTimeout(500);
const ro=await p.evaluate(()=>[...document.querySelectorAll('.rgs > *')].map(e=>e.textContent.trim().split(/\s/)[0]));
ok(/^Coffee.*,Roast,Grinder/.test(ro.join(',')),'recipe setup order '+ro.join(','));
await p.fill('#in-cf','Moonwalk');await p.waitForTimeout(200);ok(/Tiny Roasters/.test(await p.textContent('#in-cf ~ .cbx')),'added coffee shows under its roaster');
await p.fill('#in-cf','Brand New One');await p.waitForTimeout(200);await p.click('#in-cf ~ .cbx button.add');await p.waitForTimeout(200);ok(await p.isVisible('.ncm'),'recipe: new coffee pop-up');await p.click('#nc-x');
ok(!errs.length,'no errors '+errs.join(';'));await br.close();process.exit(fail);
