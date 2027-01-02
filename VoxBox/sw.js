// VoxBox offline support: newest copy when online, saved copy when offline
const CACHE='voxbox-v1',FILES=['./','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
// only remove old VoxBox caches: other apps on the same site keep theirs
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('voxbox-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
if(r.method!=='GET'||!(u.origin===location.origin||/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)))return;
e.respondWith(fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(r,copy)))}return res})
.catch(async()=>(await caches.match(r,{ignoreSearch:r.mode==='navigate'}))||(r.mode==='navigate'&&await caches.match('./'))||Response.error()))});
