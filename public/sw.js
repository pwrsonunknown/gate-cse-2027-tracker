// Offline Service Worker for GATE CSE 2027 Tracker
const CACHE_NAME = 'gate2027-v1';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SHOW_TIMER_NOTIFICATION') {
    const { title, body } = event.data;
    if (self.registration && self.registration.showNotification) {
      self.registration.showNotification(title || 'GATE 2027 Focus Active', {
        body: body || 'Study timer is ticking in real-time over Wi-Fi...',
        tag: 'gate2027-timer',
        renotify: false,
        silent: true,
        requireInteraction: true
      });
    }
  }
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  // Exclude API wifi-sync routes from offline cache
  if (event.request.url.includes('/api/wifi-sync')) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networked = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const cacheCopy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, cacheCopy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || networked;
    })
  );
});
