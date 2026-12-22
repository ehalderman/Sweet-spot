// Sweet Spot offline cache: the page loads from the network when it can, from the cache when offline.
const C='sweetspot-v3';
const CORE=['./','./index.html','./manifest.webmanifest','./icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(r.mode==='navigate'){
    // Network first, but on a slow connection show the saved copy after 8 s.
    // The fresh copy is always saved (waitUntil keeps the worker alive until it is), and a page that got the old copy is told so it can offer a refresh.
    // Before 22 Dec the save could be cut off, so phones on slow connections kept showing an old version (Erwin saw 0.9.19).
    let fromCache=false;
    const net=fetch(r).then(res=>{if(!res.ok)return res;const cp=res.clone();
      e.waitUntil(caches.open(C).then(c=>c.put('./index.html',cp)).then(()=>fromCache&&self.clients.matchAll({type:'window'}).then(cs=>cs.forEach(c=>c.postMessage({type:'fresh'})))));return res});
    e.waitUntil(net.catch(()=>{}));
    e.respondWith(new Promise(done=>{let sent=false;const send=x=>{if(!sent&&x){sent=true;done(x)}};
      const t=setTimeout(()=>caches.match('./index.html').then(h=>{if(h){fromCache=true;send(h)}}),8000);
      net.then(res=>{clearTimeout(t);send(res)}).catch(()=>{clearTimeout(t);caches.match('./index.html').then(h=>send(h||Response.error()))})}));return}
  if(u.origin===location.origin||/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>hit);return hit||net}))}
});
