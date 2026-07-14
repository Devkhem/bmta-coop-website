/* ═══════════════════════════════════════
   Service Worker — สหกรณ์ออมทรัพย์ ขสมก.
   Offline-first + Cache strategy
═══════════════════════════════════════ */
const CACHE_NAME = 'bmtacoop-v2';
const CACHE_STATIC = 'bmtacoop-static-v2';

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

/* ── Fetch strategy ──
   HTML pages (navigations): network-first, so users always get the latest
   published content — cache is only a fallback when offline.
   Static assets (css/js/json/images): cache-first for speed. */
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // Skip non-GET and external APIs (Anthropic)
  if (event.request.method !== 'GET') return;
  if (url.hostname === 'api.anthropic.com') return;
  if (url.protocol === 'chrome-extension:') return;

  const isHtmlNav = event.request.mode === 'navigate' ||
    (event.request.headers.get('accept') || '').includes('text/html');

  if (isHtmlNav) {
    event.respondWith(
      fetch(event.request).then(response => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(c => c.put(event.request, clone));
        }
        return response;
      }).catch(() => caches.match(event.request).then(cached => cached || caches.match('/index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;

      return fetch(event.request).then(response => {
        // Cache successful JS/CSS/JSON/image responses
        if (response && response.status === 200) {
          const ct = response.headers.get('content-type') || '';
          if (ct.includes('javascript') || ct.includes('css') ||
              ct.includes('json') || ct.includes('image')) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(c => c.put(event.request, clone));
          }
        }
        return response;
      }).catch(() => {});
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
