const PREFIX='slr-arcade-playable-'+encodeURIComponent(new URL(self.registration.scope).pathname)+'-';
const CACHE=PREFIX+'20261203-10';
const ASSETS=['./','./index.html','./styles.css','./play.css','./app.mjs','./games/ui-art.mjs','./games/milestones.mjs','./assets/rat-mark.svg','./assets/art.mjs','./games/checkpoints.mjs','./games/orientation.mjs','./games/clock.mjs','./games/escape-world.mjs','./games/escape-render.mjs','./games/escape-map.mjs','./games/escape-progress.mjs','./manifest.webmanifest','./games/preferences.mjs','./games/map-art.mjs','./games/escape-migrate.mjs','./games/break-racks.mjs','./games/models.mjs','./games/render.mjs','./games/storage.mjs'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(path=>new Request(path,{cache:'reload'}))))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',event=>{const url=new URL(event.request.url),scope=new URL(self.registration.scope);if(event.request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;event.respondWith(caches.open(CACHE).then(cache=>cache.match(event.request)).then(hit=>hit||fetch(event.request)))});

self.addEventListener('message',event=>{if(event.data?.type==='ACTIVATE_WHEN_IDLE')self.skipWaiting()});
