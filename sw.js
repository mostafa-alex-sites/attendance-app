/* الحضور والانصراف - service worker
   App shell is cached so the app opens offline.
   Data requests (Apps Script / any cross-origin call) are never cached or intercepted. */
const CACHE = 'attendance-shell-v1';
const SHELL = ['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(SHELL); }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener('fetch', function(e){
  const req = e.request;
  if (req.method !== 'GET') return;                 // POST to the sheet: pass through untouched
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;  // Apps Script and other origins: pass through untouched
  e.respondWith(
    fetch(req).then(function(res){
      if (res && res.ok) { const cp = res.clone(); caches.open(CACHE).then(function(c){ c.put(req, cp); }); }
      return res;
    }).catch(function(){
      return caches.match(req).then(function(r){ return r || caches.match('./index.html'); });
    })
  );
});
