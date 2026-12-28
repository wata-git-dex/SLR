const PREFIX='slr-arcade-playable-'+encodeURIComponent(new URL(self.registration.scope).pathname)+'-';
const CACHE=PREFIX+'20261228-game-rows-22';
const ASSETS=['./','./index.html','./index.html?embedded=1&v=0.5.2','./index.html?embedded=1&v=0.5.3','./index.html?embedded=1&v=0.6.0','./index.html?embedded=1&v=0.6.1','./index.html?embedded=1&v=0.6.2','./index.html?embedded=1&v=0.7.0','./index.html?embedded=1&v=0.8.0','./index.html?embedded=1&v=0.8.2','./index.html?embedded=1&v=0.9.0','./play.css?v=0.9.0','./runtime.mjs?v=0.9.0','./assets/fighters-cover.jpg?v=1','./styles.css?v=0.5.2','./assets/rat-mark.svg','./assets/avatars/cyrus.png','./assets/avatars/amber.png','./assets/avatars/felipe.png','./assets/avatars/piero.png','./manifest.webmanifest'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(path=>new Request(path,{cache:'reload'}))))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',event=>{const url=new URL(event.request.url),scope=new URL(self.registration.scope);if(event.request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;event.respondWith(caches.open(CACHE).then(cache=>cache.match(event.request)).then(hit=>hit||fetch(event.request)))});

self.addEventListener('message',event=>{if(event.data?.type==='ACTIVATE_WHEN_IDLE')self.skipWaiting()});
