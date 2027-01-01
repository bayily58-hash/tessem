// Ouvre le formulaire sans internet. Seul le formulaire est gardé : ni la page privée, ni les données.
const C='recensement-v1',PAGE=new URL('./',self.location).href;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.add(new Request(PAGE,{cache:'reload'}))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('recensement-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.mode!=='navigate'||(u.origin+u.pathname!==PAGE&&u.origin+u.pathname!==PAGE+'index.html'))return;
 e.respondWith((async()=>{
  const c=await caches.open(C),vieux=await c.match(PAGE);
  const net=fetch(PAGE,{cache:'no-cache'}).then(async r=>{if(r.ok&&!r.redirected)await c.put(PAGE,r.clone());return r});
  if(!vieux)return net;
  net.catch(()=>{});
  // Réseau lent : après 4 secondes, on ouvre la page gardée
  return Promise.race([net.then(r=>r.ok?r:vieux).catch(()=>vieux),new Promise(r=>setTimeout(()=>r(vieux),4000))]);
 })());
});
