// Service worker for offline support.
//
// Strategy per request kind:
//   same-origin navigation (HTML)      network-first, cached page as fallback
//   same-origin app assets             cache-first: scripts, styles, workers,
//                                      fonts, images and the compact data
//                                      files (*.bin, *.gz) fetched by the
//                                      decoder workers
//   cross-origin glyph fonts (.pbf)    cache-first opaque: maplibre label
//                                      glyphs stay available after a first
//                                      online visit
//   everything else (basemap tiles,    network only: rasters do not work
//   WMS...)                            offline by design

const CACHE_NAME = 'maps-ia-offline-v1.34';

// Files that exist with a stable name in both dev and build. The hashed
// bundles produced by Vite are not listed here: they are cached on demand
// by the cache-first fetch handler below (immutable names, safe to keep).
const FILES_TO_CACHE = [
  './index.html',
  './main.html',
  './leaflet2.html',
  './cesium.html',
  './openlayers.html',
  './gleo.html',
  './maplibre_deckgl.html',
  './maptalks.html',
  './manifest.json',
  './sw_ml.js'
];

self.addEventListener('install', (event) => {
  // Dev mode: activate immediately without waiting for other clients.
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(FILES_TO_CACHE))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  event.respondWith(handleRequest(request));
});

/**
 * Same-origin resources worth keeping forever: everything the app loads
 * as a document asset, the app's own bundles (by extension, so the
 * page's cache warm-up fetches are stored too), and the compact data
 * files fetched by the decoder workers.
 */
function isCacheableSameOrigin(request, pathname) {
  if (request.destination === 'script'
    || request.destination === 'style'
    || request.destination === 'worker'
    || request.destination === 'font'
    || request.destination === 'image') {
    return true;
  }
  return /\.(bin|gz|js|mjs|css|svg|png|json)$/.test(pathname);
}

async function handleRequest(request) {
  // HTML pages: network first, fall back to cache when offline.
  if (request.mode === 'navigate') {
    return htmlNetworkFirst(request);
  }

  const url = new URL(request.url);
  const sameOrigin = url.origin === self.location.origin;

  if (sameOrigin && isCacheableSameOrigin(request, url.pathname)) {
    return cacheFirst(request);
  }

  // Label glyph ranges from the remote font server: opaque cache-first,
  // so labels keep rendering after a first online visit.
  if (!sameOrigin && url.pathname.endsWith('.pbf')) {
    return cacheFirst(request);
  }

  // Basemap tiles, WMS/WMTS and the rest: straight to the network.
  return fetch(request);
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);

  const cached = await cache.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  // Same-origin: only cache genuine (non-redirected, opaque-free) responses.
  // Cross-origin glyph fonts come back opaque (status 0, ok false) and
  // must be cached as-is for offline label rendering.
  if (response.type === 'opaque'
    || (response.ok && response.type === 'basic')) {
    await cache.put(request, response.clone());
  }
  return response;
}

async function htmlNetworkFirst(request) {
  const cache = await caches.open(CACHE_NAME);

  try {
    const response = await fetch(request);
    cache.put(request, response.clone());
    return response;
  } catch {
    // Offline: use the cached page, or the cached index as a last resort.
    const cached = await cache.match(request);
    if (cached) return cached;
    return cache.match('/index.html');
  }
}

console.log('SW: ' + CACHE_NAME);
