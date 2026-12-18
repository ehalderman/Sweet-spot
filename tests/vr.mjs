import {createRequire} from 'module';const require=createRequire('/opt/node22/lib/node_modules/');
const {chromium}=require('playwright');
const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const U=new URL('../index.html',import.meta.url).href+'#';
await p.goto(U+'suggestions');await p.waitForTimeout(300);await p.screenshot({path:'/tmp/t/vr0.png'});
for(const k of ['apcold','apconc','fpcold','v60iced']){await p.goto(U+'recipe-'+k);await p.waitForTimeout(300);
 console.log(k,'|',await p.textContent('#facts'),'|',(await p.textContent('#prep')).slice(0,140));
 await p.click('.stages button[data-p="brew"]');await p.click('#go');await p.waitForTimeout(1500);
 console.log('  steps end:',(await p.textContent('#steps')).slice(-120));
 await p.click('.stages button[data-p="result"]');await p.evaluate(()=>{const r=document.querySelectorAll('#tq input[type=range]');r[1].value=-2;r[1].dispatchEvent(new Event('input',{bubbles:true}))});await p.waitForTimeout(100);
 console.log('  adv:',(await p.textContent('#adv')).slice(0,200));
}
await p.screenshot({path:'/tmp/t/vr1.png'});
// multiple grinders
await p.goto(U+'profile');await p.waitForTimeout(200);await p.fill('#pgs','Wilfa Svart');await p.waitForTimeout(80);await p.click('.cbx button[data-k="0"]');await p.waitForTimeout(100);await p.fill('#pgs','1Zpresso K');await p.waitForTimeout(80);await p.click('.cbx button[data-k="0"]');await p.waitForTimeout(100);
console.log('prof grinders',await p.textContent('#pg'),await p.evaluate(()=>document.querySelector('#pgs').placeholder));
await p.goto(U+'log');await p.waitForTimeout(300);await p.click('.stages button[data-p="grind"]');await p.waitForTimeout(200);
console.log('gseg',await p.textContent('#gseg'),'sel',await p.inputValue('#f-grinder'));
await p.click('#gseg button >> nth=1');await p.waitForTimeout(200);console.log('after chip',await p.inputValue('#f-grinder'),await p.evaluate(()=>document.querySelector('#gseg .on')?.textContent),await p.evaluate(()=>(document.querySelector('header.top').offsetHeight+document.querySelector('#app').scrollHeight)));
await p.screenshot({path:'/tmp/t/vr2.png'});
console.log('errs',errs);await b.close();
