// Sweet Spot offline cache: the page loads from the network when it can, from the cache when offline.
const C='sweetspot-v2';
const CORE=['./','./index.html','./manifest.webmanifest','./icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(r.mode==='navigate'){
    // Network first, but on a slow connection show the saved copy after 4 s (the new one is saved for next time).
    e.respondWith(new Promise(done=>{let sent=false;const send=x=>{if(!sent&&x){sent=true;done(x)}};
      const net=fetch(r).then(res=>res.ok?res.blob().then(b=>{const full=new Response(b,{status:res.status,statusText:res.statusText,headers:res.headers});caches.open(C).then(c=>c.put('./index.html',full.clone()));return full}):res);
      const t=setTimeout(()=>caches.match('./index.html').then(send),4000);
      net.then(res=>{clearTimeout(t);send(res)}).catch(()=>caches.match('./index.html').then(h=>send(h||Response.error())))}));return}
  if(u.origin===location.origin||/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>hit);return hit||net}))}
});
