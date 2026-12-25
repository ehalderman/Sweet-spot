// Opening animation: the cup lands, its arrow grows until the screen is orange, then the app opens. Shown once per visit, a tap skips it, calm version for reduced motion.
import { launch } from './lib/browser.mjs';
const b=await launch();
const url=new URL('../index.html',import.meta.url).href+'?splash#home';let bad=0;const ok=(v,m)=>{console.log((v?'ok   ':'FAIL ')+m);if(!v)bad++};const errs=[];
const open=async o=>{const p=await (await b.newContext({viewport:{width:390,height:844},...o})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(url);return p};
const here=p=>p.evaluate(()=>!!document.getElementById('splash')),gone=(p,ms)=>p.waitForFunction(()=>!document.getElementById('splash'),null,{timeout:ms}).then(()=>true,()=>false);
let p=await open({});ok(await here(p),'shows on the first load');
ok(await p.evaluate(()=>document.querySelectorAll('#splash .sp-cup path').length===2&&!!document.querySelector('#splash .sp-ar').getAttribute('d')),'draws the cup and the arrow');
// every spot must be orange before any of the app shows (Erwin, 23 Dec: the bottom part appeared all of a sudden)
ok(await p.evaluate(()=>new Promise(r=>{const sp=document.getElementById('splash'),el=sp.querySelector('.sp-ar');let covered=false;const f=()=>{if(+(sp.style.opacity||1)<1){r(covered);return}
 if(sp.isConnected){const m=el.getScreenCTM().inverse(),W=innerWidth,H=innerHeight;covered=[[1,1],[W-1,1],[1,H-1],[W-1,H-1],[W/2,H/2],[W/2,H-1]].every(([x,y])=>el.isPointInStroke(new DOMPoint(x,y).matrixTransform(m)))}requestAnimationFrame(f)};f();setTimeout(()=>r(false),8000)})),'the arrow fills the whole screen before the app opens');
ok(await gone(p,8000),'goes away by itself');ok(await p.evaluate(()=>!document.body.style.background&&!document.documentElement.style.background),'page background is back to normal');
// Safari paints the area above the logo bar with the page colour, and pulled the whole frame down (Erwin, 25 Dec)
ok(await p.evaluate(()=>{const c=(e,k)=>getComputedStyle(e)[k],h=document.documentElement;return c(h,'backgroundColor')==='rgb(31, 77, 58)'&&c(document.body,'backgroundColor')==='rgba(0, 0, 0, 0)'&&c(document.querySelector('#app'),'backgroundColor')==='rgb(255, 255, 255)'&&c(h,'overscrollBehaviorY')==='none'}),'green page behind a white app, and it can not be pulled down');
ok(await p.evaluate(()=>/Log a/.test(document.querySelector('#app').innerText)),'the app is behind it');
await p.reload();ok(!await here(p),'does not show again in the same visit');
p=await open({});await p.evaluate(()=>document.getElementById('splash')?.click());ok(await gone(p,1200),'a tap skips it');
p=await open({reducedMotion:'reduce'});ok(await p.evaluate(()=>document.querySelector('.sp-ar').getAttribute('stroke-width')<60),'reduced motion: the logo stands still');ok(await gone(p,4000),'reduced motion: goes away');
ok(!errs.length,'no page errors '+errs.join(' | '));await b.close();process.exit(bad?1:0);
