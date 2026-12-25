// Network-first so updates arrive, cache fallback so the app opens offline at the gym.
// Only this site's own files are cached: sync requests to the Worker must never be stored.
const C='gymmy-v5';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','moves.js','guide/guide.js','guide/rep.js','guide/grip.js','guide/view.js','manifest.webmanifest','icon.svg'])));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{const c2=r.clone();caches.open(C).then(c=>c.put(e.request,c2));return r}).catch(()=>caches.match(e.request)));
});
// Rest alert from the sync server, for when the phone is locked. iPhone needs every push to show something.
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){}
  e.waitUntil(self.registration.showNotification(d.title||'Rest over. Go!',{body:d.body||'',tag:'rest',renotify:true,vibrate:[250,120,250,120,400],icon:'icon.svg'}))});
self.addEventListener('notificationclick',e=>{e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l[0]?l[0].focus():self.clients.openWindow('./')))});
