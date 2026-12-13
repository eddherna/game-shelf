// Las portadas se descargan una vez y quedan en Cache Storage: la app no vuelve a
// pedirlas al CDN aunque el CDN no mande cabeceras de cache.
// shortcut: la URL es la clave -> al cambiar una portada hay que subirla con otro nombre.
const CACHE = 'game-shelf-covers';

self.addEventListener('install', () => {
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.method !== 'GET' || request.destination !== 'image') {
        return;
    }
    // solo las remotas (S3): los recursos de la app no se guardan aqui
    if (new URL(request.url).origin === self.location.origin) {
        return;
    }

    event.respondWith(
        caches.open(CACHE).then(async (cache) => {
            const hit = await cache.match(request);
            if (hit) {
                return hit;
            }
            const response = await fetch(request);
            if (response.ok || response.type === 'opaque') {
                cache.put(request, response.clone());
            }
            return response;
        })
    );
});
