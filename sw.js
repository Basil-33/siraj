// keeps the game on the phone so it opens without a connection
const V='siraj-fd470e302c',F=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png','./music.m4a'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
// a new version is ready: open pages are told, and reload themselves when nobody is playing
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(async k=>{await Promise.all(k.filter(n=>n.startsWith('siraj-')&&n!==V).map(n=>caches.delete(n)));await self.clients.claim();for(const c of await self.clients.matchAll({type:'window'}))c.postMessage({siraj:V.slice(6)})})));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(e.request,{ignoreSearch:true});const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>null);if(hit){e.waitUntil(net);return hit}return(await net)||(e.request.mode==='navigate'?c.match('./index.html'):Response.error())}))});
