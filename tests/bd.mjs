// brew page after saving a beginner brew (20 Dec): Saved line + Done, Add a note, Change my answer, quiet delete link
import {createRequire} from 'module';const require=createRequire('/opt/node22/lib/node_modules/');
const {chromium}=require('playwright');const br=await chromium.launch({ args: ['--font-render-hinting=none'] });
const p=await (await br.newContext({viewport:{width:390,height:844},deviceScaleFactor:2})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
let fail=0;const ok=(c,m)=>{console.log((c?'ok ':'FAIL ')+m);if(!c)fail=1};
const B=process.env.U||'http://localhost:8766/index.html';
await p.goto(B+'#easy-aeropress');await p.waitForTimeout(400);
for(let k=0;k<14&&!(await p.$('.ezf'));k++){await p.locator('#ez-st, #ez-go, #ez-nx:visible').first().click();await p.waitForTimeout(120)}
await p.click('.ezf [data-k=weak]');await p.click('#ez-sv');await p.waitForTimeout(500);
await p.screenshot({path:'/tmp/t/bd1.png',fullPage:true});
ok(await p.isVisible('.savedok'),'saved line');ok(await p.isVisible('#bdone'),'Done button');ok(!(await p.$('#again')),'no Brew again right after saving');
ok(!(await p.$('a[href^="#edit-"]')),'no Edit for beginner brew');ok(await p.isVisible('.svi #del'),'delete is an icon at the top');
await p.click('#bedit');await p.fill('#eznt','Friedhats Odd Couple');await p.click('#eznok');await p.waitForTimeout(300);
ok(/Friedhats Odd Couple/.test(await p.textContent('#app')),'note saved');ok(await p.isVisible('#bdone'),'still Done after re-render');
await p.click('#bedit');await p.click('#ezx .ezf [data-k=good]');await p.click('#eznok');await p.waitForTimeout(300);
ok(/Just right/.test(await p.textContent('.ezsaid')),'answer changed to Just right');
await p.screenshot({path:'/tmp/t/bd2.png',fullPage:true});
await p.click('#bdone');await p.waitForTimeout(300);ok(await p.evaluate(()=>location.hash)==='#home','Done goes home');
await p.goto(B+'#my-brews');await p.waitForTimeout(300);await p.click('a[href^="#brew-"], [data-id]');await p.waitForTimeout(300);
ok(await p.isVisible('#again')&&!(await p.$('.savedok')),'opened later: Brew again, no saved line');
ok(!errs.length,'no errors '+errs.join(';'));await br.close();process.exit(fail);
