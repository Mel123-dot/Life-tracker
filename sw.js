/* Legt die App auf dem Gerät ab, damit sie ohne Internet startet. */
const CACHE='mein-jahr-app';
const FILES=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const k=e.request.mode==='navigate'?'./index.html':u.origin+u.pathname;
  /* Sofort aus dem Speicher, im Hintergrund nach einer neuen Fassung schauen. */
  const net=fetch(k,{cache:'no-cache'}).then(async r=>{if(r.ok)await(await caches.open(CACHE)).put(k,r.clone());return r});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(caches.open(CACHE).then(c=>c.match(k)).then(r=>r||net));
});
