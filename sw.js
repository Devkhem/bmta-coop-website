/* ═══════════════════════════════════════
   Service Worker — สหกรณ์ออมทรัพย์ ขสมก.
   Offline-first + Cache strategy
═══════════════════════════════════════ */
const CACHE_NAME = 'bmtacoop-v1';
const CACHE_STATIC = 'bmtacoop-static-v1';

// Files to cache immediately on install
const PRECACHE = [
  '/',
  '/index.html',
  '/services.html',
  '/shares.html',
  '/contact.html',
  '/news.html',
  '/activities.html',
  '/regulations.html',
  '/claude-guide.html',
  '/fino.html',
  '/credit-score.html',
  '/css/main.css',
  '/js/main.js',
  '/js/fino-widget.js',
  '/data/regulations-db.json',
  '/data/members-db.json',
  '/manifest.json',
  'https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;500;600;700;800&display=swap'
];

/* ── Install ── */
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_STATIC).then(cache => {
      return cache.addAll(PRECACHE).catch(() => {});
    }).then(() => self.skipWaiting())
  );
});

/* ── Activate + clean old caches ── */
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k !== CACHE_STATIC && k !== CACHE_NAME)
            .map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

/* ── Fetch: Cache first, fallback to network ── */
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // Skip non-GET and external APIs (Anthropic)
  if (event.request.method !== 'GET') return;
  if (url.hostname === 'api.anthropic.com') return;
  if (url.protocol === 'chrome-extension:') return;

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;

      return fetch(event.request).then(response => {
        // Cache successful HTML/CSS/JS/JSON responses
        if (response && response.status === 200) {
          const ct = response.headers.get('content-type') || '';
          if (ct.includes('text/html') || ct.includes('javascript') ||
              ct.includes('css') || ct.includes('json') || ct.includes('image')) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(c => c.put(event.request, clone));
          }
        }
        return response;
      }).catch(() => {
        // Offline fallback
        if (event.request.headers.get('accept')?.includes('text/html')) {
          return caches.match('/index.html');
        }
      });
    })
  );
});

/* ── Push Notifications (future) ── */
self.addEventListener('push', event => {
  const data = event.data?.json() || { title: 'สหกรณ์ ขสมก.', body: 'มีการแจ้งเตือนใหม่' };
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '/images/icon-192.png',
      badge: '/images/icon-96.png',
      vibrate: [100, 50, 100],
      data: { url: data.url || '/' }
    })
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(
    clients.openWindow(event.notification.data?.url || '/')
  );
});
