// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Cupgrade offline cache: the page loads from the network when it can, from the cache when offline.
const C='cupgrade-v4';// v2: login.html and signup.html are pages of their own. v3: recipes/ stays out of the saved copies. v4: the app is downloaded once, not twice
const CORE=['./login.html','./signup.html','./auth.css?v=6','./auth.js?v=1','./manifest.webmanifest','./icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png'];
// './' is the address people just opened, so the browser still has it. Asking for './index.html' downloaded the whole app again.
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all([c.addAll(CORE),fetch('./').then(r=>{if(!r.ok)throw new Error('no app');return c.put('./index.html',r)})])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(r.mode==='navigate'){
    if(!/\/(index\.html|login(\.html)?|signup(\.html)?)?$/.test(u.pathname)||/\/(recipes|grinders|machines|brew-school|roasters)\//.test(u.pathname))return;// recipe, grinder, machine, Brew school and roaster pages, sitemap: plain web pages, never saved as the app
    const m=/\/(login|signup)(\.html)?$/.exec(u.pathname),PAGE=m?'./'+m[1]+'.html':'./index.html';// each page has its own saved copy
    // Network first, but on a slow connection show the saved copy after 2 s (Erwin, 23 Dec; was 8).
    // The fresh copy is always saved (waitUntil keeps the worker alive until it is), and a page that got the old copy is told so it can offer a refresh.
    // Before 22 Dec the save could be cut off, so phones on slow connections kept showing an old version (Erwin saw 0.9.19).
    let fromCache=false;
    const net=fetch(r).then(res=>{if(!res.ok)return res;const cp=res.clone();
      e.waitUntil(caches.open(C).then(c=>c.put(PAGE,cp)).then(()=>fromCache&&self.clients.matchAll({type:'window'}).then(cs=>cs.forEach(c=>c.postMessage({type:'fresh'})))));return res});
    e.waitUntil(net.catch(()=>{}));
    e.respondWith(new Promise(done=>{let sent=false;const send=x=>{if(!sent&&x){sent=true;done(x)}};
      const t=setTimeout(()=>caches.match(PAGE).then(h=>{if(h){fromCache=true;send(h)}}),2000);
      net.then(res=>{clearTimeout(t);send(res)}).catch(()=>{clearTimeout(t);caches.match(PAGE).then(h=>send(h||Response.error()))})}));return}
  if(u.origin===location.origin||/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>hit);return hit||net}))}
});
