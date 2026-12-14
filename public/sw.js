// PARTYBOX lightweight network-only pass-through service worker for PWA installability (never serves stale JS/HTML)
const CACHE_NAME = 'partybox-shell-v2';

self.addEventListener('install', event => {
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', event => {
  // Always prefer network so live Socket.IO & API calls stay fresh
  if (event.request.method !== 'GET' || event.request.url.includes('/socket.io/') || event.request.url.includes('/api/')) {
    return;
  }
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
