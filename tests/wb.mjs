// the question about a missing grinder, in the style of the welcome
import { launch } from './lib/browser.mjs';
const b=await launch();
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const B=process.env.U||'http://localhost:8766/index.html';const O=process.env.O||'/tmp/t/wb-';
let fail=0;const ok=(c,m)=>{console.log((c?'ok ':'FAIL ')+m);if(!c)fail=1};
await p.goto(B+'?pop=grinder');await p.waitForTimeout(500);
ok(await p.isVisible('#welp'),'pop-up shows over home');ok(await p.isVisible('.home'),'home underneath');
ok(!(await p.$('#pr'))&&!(await p.$('#pm'))&&!(await p.$('#mach')),'only the grinder is asked');
await p.screenshot({path:O+'1.png'});
await p.fill('#pgs','Wilfa Svart');await p.waitForTimeout(150);await p.click('.cbx button[data-k="0"]');await p.waitForTimeout(300);
ok(!(await p.$('#welp'))&&await p.evaluate(()=>/Wilfa Svart/.test(localStorage.getItem('mygrind.v1'))),'picking it saves it and closes');ok(await p.isVisible('#hb-log'),'home is usable after saving');
await p.evaluate(()=>localStorage.clear());await p.goto(B+'?pop=grinder');await p.waitForTimeout(400);
ok(await p.evaluate(()=>{const m=document.querySelector('#welp .mbox');return m.getBoundingClientRect().bottom<=innerHeight+1}),'fits screen');
await p.click('#wskip');await p.waitForTimeout(300);ok(!(await p.$('#welp')),'Not now closes');
await p.goto(B);await p.waitForTimeout(400);ok(!(await p.$('#welp')),'does not come back after skip');
ok(!errs.length,'no errors '+errs.join(';'));await b.close();process.exit(fail);
