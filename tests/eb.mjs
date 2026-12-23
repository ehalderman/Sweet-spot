// Edge swipe back: off in an iPhone Safari tab (Safari does its own), on elsewhere; goes back exactly one page.
import {createRequire} from 'module';const require=createRequire('/opt/node22/lib/node_modules/');
const {chromium}=require('playwright');
const b=await chromium.launch({ args: ['--font-render-hinting=none'] });const U=new URL('../index.html',import.meta.url).href+'#';
for(const [name,ua] of [['iphone-tab','Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'],['other',undefined]]){
 const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,...(ua?{userAgent:ua}:{})});const p=await ctx.newPage();
 await p.goto(U+'suggestions');await p.waitForTimeout(200);await p.evaluate(()=>location.hash='method-v60');await p.waitForTimeout(200);await p.evaluate(()=>location.hash='recipe-v60');await p.waitForTimeout(300);
 await p.evaluate(()=>{const el=document.querySelector('#app');const mk=x=>new Touch({identifier:1,target:el,clientX:x,clientY:400});
  el.dispatchEvent(new TouchEvent('touchstart',{touches:[mk(10)],changedTouches:[mk(10)],bubbles:true}));
  el.dispatchEvent(new TouchEvent('touchend',{touches:[],changedTouches:[mk(300)],bubbles:true}))});
 await p.waitForTimeout(400);console.log(name,await p.evaluate(()=>location.hash));await ctx.close()}
await b.close();
