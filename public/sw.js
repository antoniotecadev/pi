const CACHE_NAME = 'preparacao-app-v1';
const DYNAMIC_CACHE = 'preparacao-dynamic-v1';
const OFFLINE_URLS = [
  '/',
  '/entrar',
  '/student-hub',
  '/smart-reader-interface',
  '/quiz-history',
  '/premium-access-payment-screen',
  '/onboarding-contest-selection-screen',
  '/settings'
];

// Install event: Pre-cache core shell pages
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] Pre-caching offline shell routes');
      return cache.addAll(OFFLINE_URLS).catch((err) => {
        console.warn('[SW] Some pre-cache routes failed to load:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

// Activate event: Clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME && cache !== DYNAMIC_CACHE) {
            console.log('[SW] Deleting old cache:', cache);
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch event: Network-first with cache fallback for HTML pages, Cache-first for static assets
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests or chrome-extension URLs
  if (request.method !== 'GET' || !url.protocol.startsWith('http')) {
    return;
  }

  // Handle navigation & page HTML requests (Network first, then Cache)
  if (request.mode === 'navigate' || request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(
      fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseToCache = networkResponse.clone();
            caches.open(DYNAMIC_CACHE).then((cache) => {
              cache.put(request, responseToCache);
            });
          }
          return networkResponse;
        })
        .catch(async () => {
          console.log('[SW] Network failed. Serving from cache for:', request.url);
          const cachedResponse = await caches.match(request);
          if (cachedResponse) {
            return cachedResponse;
          }
          // Fallback to student-hub or home
          const fallback = await caches.match('/student-hub') || await caches.match('/');
          return fallback || new Response(
            `<!DOCTYPE html>
            <html lang="pt">
            <head>
              <meta charset="UTF-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <title>Modo Offline — Preparação Inteligente</title>
              <style>
                body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; text-align: center; padding: 20px; }
                .card { background: #1e293b; border: 1px solid #334155; padding: 32px; border-radius: 20px; max-width: 480px; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.5); }
                h1 { font-size: 20px; margin-bottom: 8px; color: #38bdf8; }
                p { font-size: 14px; color: #94a3b8; line-height: 1.6; margin-bottom: 24px; }
                .btn { background: #0284c7; color: #fff; border: none; padding: 12px 24px; font-weight: 700; border-radius: 12px; cursor: pointer; text-decoration: none; display: inline-block; }
              </style>
            </head>
            <body>
              <div class="card">
                <h1>Você está desconectado da internet</h1>
                <p>Os seus materiais de leitura guardados e questões de simulados salvas no dispositivo continuam disponíveis localmente!</p>
                <button class="btn" onclick="window.location.reload()">Tentar Reconectar</button>
              </div>
            </body>
            </html>`,
            { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
          );
        })
    );
    return;
  }

  // Handle static assets & API calls (Stale-while-revalidate / Cache-first)
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      const fetchPromise = fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
            const responseToCache = networkResponse.clone();
            caches.open(DYNAMIC_CACHE).then((cache) => {
              cache.put(request, responseToCache);
            });
          }
          return networkResponse;
        })
        .catch(() => cachedResponse);

      return cachedResponse || fetchPromise;
    })
  );
});

// Listen for custom message to cache explicit materials
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'PRE_CACHE_MATERIAL') {
    const urlsToCache = event.data.urls || [];
    caches.open(DYNAMIC_CACHE).then((cache) => {
      cache.addAll(urlsToCache).then(() => {
        event.ports[0]?.postMessage({ status: 'success', count: urlsToCache.length });
      }).catch((err) => {
        event.ports[0]?.postMessage({ status: 'error', error: err.toString() });
      });
    });
  }
});
