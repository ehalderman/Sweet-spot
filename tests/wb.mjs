// welcome pop-up (20 Dec): methods + grinder, then "Save to My equipment" (one button)
import {createRequire} from 'module';const require=createRequire('/opt/node22/lib/node_modules/');
const {chromium}=require('playwright');const b=await chromium.launch({ args: ['--font-render-hinting=none'] });
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const B=process.env.U||'http://localhost:8766/index.html';const O=process.env.O||'/tmp/t/wb-';
let fail=0;const ok=(c,m)=>{console.log((c?'ok ':'FAIL ')+m);if(!c)fail=1};
await p.goto(B+'?welcome');await p.waitForTimeout(500);
ok(await p.isVisible('#welp'),'pop-up shows over home');ok(await p.isVisible('.home'),'home underneath');
ok(!(await p.$('#pr'))&&!(await p.$('#wbk')),'no roast or backup question');
await p.screenshot({path:O+'1.png'});
await p.click('#pm [data-m=v60]');await p.fill('#pgs','Wilfa Svart');await p.waitForTimeout(150);await p.click('.cbx button[data-k="0"]');await p.waitForTimeout(150);
ok(/Wilfa Svart/.test(await p.textContent('#welp #pg')),'grinder picked inside pop-up');
await p.screenshot({path:O+'2.png'});
ok(await p.evaluate(()=>{const m=document.querySelector('#welp .mbox');return m.getBoundingClientRect().bottom<=innerHeight+1}),'fits screen');
await p.click('#wsave');await p.waitForTimeout(300);
ok(!(await p.$('#welp')),'closed after save');ok(await p.isVisible('#hb-log'),'home is usable after saving');ok(await p.evaluate(()=>location.hash)!=='#welcome','stays home');
await p.screenshot({path:O+'3.png'});
// + Add reveals hidden methods; skip closes
await p.evaluate(()=>localStorage.clear());await p.goto(B+'?welcome');await p.waitForTimeout(400);await p.click('#pmadd');await p.waitForTimeout(150);
ok(await p.evaluate(()=>!!document.querySelector('#pmi')&&!document.querySelector('#pm [data-m][hidden]')),'+ Add shows input and hidden methods');
await p.click('#wskip');await p.waitForTimeout(300);if(await p.$('#welp'))await p.click('#wskip');/* the first tap only closes an open search list (0.15.0) */await p.waitForTimeout(200);ok(!(await p.$('#welp')),'× closes');
await p.reload();await p.waitForTimeout(400);ok(!(await p.$('#welp')),'does not come back after skip');
ok(!errs.length,'no errors '+errs.join(';'));await b.close();process.exit(fail);
