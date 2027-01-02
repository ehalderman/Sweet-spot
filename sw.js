// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Cupgrade offline cache: the page loads from the network when it can, from the cache when offline.
const C='cupgrade-v5';// v2: login.html and signup.html are pages of their own. v3: recipes/ stays out of the saved copies. v4: the app is downloaded once, not twice. v5: the app is index.html plus the files in app/
const CORE=['./login.html','./signup.html','./auth.css?v=6','./auth.js?v=1','./manifest.webmanifest','./icons/web-180.png','./icons/icon-192.png','./icons/web-192.png','./icons/web-512.png'];
// The files of app/ carry a version number made from what is in them (tools/versions.mjs), so a saved one is always right and never fetched again.
const APPFILE=/"(app\/[\w/.-]+\?v=\w+)"/g,files=h=>[...h.matchAll(APPFILE)].map(m=>new URL(m[1],self.registration.scope).href);
// The page is saved only after all its files are in, so the saved copy is always complete and never a mix of two versions.
// The files of the page saved before it stay too: it may still be on the screen. Older ones go.
async function saveApp(res){const c=await caches.open(C),h=await res.clone().text(),now=files(h),old=await c.match('./index.html'),was=old?files(await old.text()):[];
  await Promise.all(now.map(async u=>{if(await c.match(u))return;const r=await fetch(u);if(!r.ok)throw new Error('no '+u);await c.put(u,r)}));
  await c.put('./index.html',res);
  await Promise.all((await c.keys()).filter(k=>/\/app\/.*\?v=/.test(k.url)&&!now.includes(k.url)&&!was.includes(k.url)).map(k=>c.delete(k)))}
// './' is the address people just opened, so the browser still has it. Asking for './index.html' downloaded the whole app again.
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all([c.addAll(CORE),fetch('./').then(r=>{if(!r.ok)throw new Error('no app');return saveApp(r)})])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// The app is about to load the version that was just saved: open it straight from here, without waiting for the network
let now=0;self.addEventListener('message',e=>{if(e.data&&e.data.type==='now'){now=Date.now();e.ports[0]?.postMessage(1)}});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(r.mode==='navigate'){
    if(!/\/(index\.html|login(\.html)?|signup(\.html)?)?$/.test(u.pathname)||/\/(recipes|grinders|machines|brew-school|roasters)\//.test(u.pathname))return;// recipe, grinder, machine, Brew school and roaster pages, sitemap: plain web pages, never saved as the app
    const m=/\/(login|signup)(\.html)?$/.exec(u.pathname),PAGE=m?'./'+m[1]+'.html':'./index.html';// each page has its own saved copy
    // Network first, but on a slow connection show the saved copy after 2 s (Erwin, 23 Dec; was 8).
    // The fresh copy is always saved (waitUntil keeps the worker alive until it is), and a page that got an older copy is told, so it can load the new one at a quiet moment (freshGo in app/router.js). Only when the two really differ (Erwin, 1 Jan 2027: the message came far too often).
    // Before 22 Dec the save could be cut off, so phones on slow connections kept showing an old version (Erwin saw 0.9.19).
    if(!m&&Date.now()-now<5000){now=0;e.respondWith(caches.match(PAGE).then(h=>h||fetch(r)));return}
    let shown=null;
    const net=fetch(r).then(res=>{if(!res.ok)return res;const cp=res.clone(),cmp=res.clone();
      e.waitUntil((m?caches.open(C).then(c=>c.put(PAGE,cp)):saveApp(cp)).then(async()=>{if(m||!shown||await shown===await cmp.text())return;(await self.clients.matchAll({type:'window'})).forEach(c=>c.postMessage({type:'fresh',diff:true}))}));return res});
    e.waitUntil(net.catch(()=>{}));
    e.respondWith(new Promise(done=>{let sent=false;const send=x=>{if(!sent&&x){sent=true;done(x)}};
      const t=setTimeout(()=>caches.match(PAGE).then(h=>{if(h&&!sent){shown=h.clone().text();send(h)}}),2000);
      net.then(res=>{clearTimeout(t);send(res)}).catch(()=>{clearTimeout(t);caches.match(PAGE).then(h=>send(h||Response.error()))})}));return}
  if(u.origin===location.origin&&/\/app\/.*\?v=/.test(u.href)){e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok){const cp=res.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,cp)))}return res})));return}
  if(u.origin===location.origin||/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>hit);return hit||net}))}
});
