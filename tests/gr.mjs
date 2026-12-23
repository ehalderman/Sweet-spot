import {createRequire} from 'module';const require=createRequire('/opt/node22/lib/node_modules/');
const {chromium}=require('playwright');
const b=await chromium.launch({ args: ['--font-render-hinting=none'] });const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(new URL('../index.html',import.meta.url).href+'#home');await p.waitForTimeout(300);
console.log(await p.evaluate(()=>{const bad=[];allGrinders().forEach(g=>{const sc=scaleOf(g);if(g.start)Object.entries(g.start).forEach(([m,[a,b]])=>{const i=sc.find(a),j=sc.find(b);if(i<0||j<0||j<i)bad.push(g.name+' '+m+' '+a+'-'+b+' '+i+','+j)})});
 return {n:allGrinders().length,bad,svart:startText(allGrinders().find(g=>g.id==='wilfa-svart'),'v60'),k6:startText(allGrinders().find(g=>g.id==='kingrinder-k6'),'v60'),jx:startText(allGrinders().find(g=>g.id==='1zpresso-jx-pro'),'v60')}}));
console.log('errs',errs);await b.close();
