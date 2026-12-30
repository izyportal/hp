const CACHE_NAME = 'izy-portal-v2';

self.addEventListener('install', event => {
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});

// Siap menerima Web Push dari server/worker VAPID di masa depan
self.addEventListener('push', event => {
  let payload = {
    title: 'Pengingat IZY Portal',
    body: 'Ada pengingat baru dari staf.',
    tag: 'izy-ingatkan',
    url: './'
  };
  if (event.data) {
    try {
      const json = event.data.json();
      payload = Object.assign(payload, json);
    } catch (e) {
      try {
        payload.body = event.data.text() || payload.body;
      } catch (_) {}
    }
  }
  event.waitUntil(
    self.registration.showNotification(payload.title || 'Pengingat IZY Portal', {
      body: payload.body || '',
      icon: 'https://i.ibb.co.com/Vchj5f62/Logo-IZY.png',
      badge: 'https://i.ibb.co.com/Vchj5f62/Logo-IZY.png',
      tag: payload.tag || ('izy-ingatkan-' + Date.now()),
      renotify: true,
      requireInteraction: false,
      vibrate: [150, 80, 150],
      data: { url: payload.url || './' }
    })
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || './';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clientList => {
      for (const client of clientList) {
        if ('focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});