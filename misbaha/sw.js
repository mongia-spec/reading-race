const V='misbaha-1',F=["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png", "icon-180.png", "amiri-arabic-400-normal.woff2", "amiri-latin-700-normal.woff2", "tajawal-arabic-700-normal.woff2", "tajawal-latin-700-normal.woff2", "amiri-arabic-700-normal.woff2", "tajawal-arabic-500-normal.woff2", "amiri-latin-400-normal.woff2", "tajawal-latin-500-normal.woff2"];
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('misbaha-')&&n!==V).map(n=>caches.delete(n)))).then(()=>clients.claim())));
// Pages come from the network first so corrections arrive; the cache serves offline
addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const nav=e.request.mode==='navigate';
e.respondWith(nav?fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(k=>k.put('./',c))}return r}).catch(()=>caches.match('./')):caches.match(e.request).then(r=>r||fetch(e.request)))});
