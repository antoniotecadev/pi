// Service Worker — Preparação Inteligente
// Estratégias:
//  - /_next/static/* (ficheiros com hash, imutáveis): cache-first.
//  - Navegações (HTML): network-first, guardadas pelo caminho (sem query);
//    offline → página guardada → painel → página offline.
//  - Pedidos RSC (navegação cliente do Next): só rede; se falharem, o Next
//    faz uma navegação completa, que é servida pela cache de páginas.
//  - /api/*: nunca guardado (dados de sessão e conteúdo protegido).
//  - O conteúdo Premium offline NÃO passa por aqui: vive cifrado no
//    IndexedDB, ligado ao aparelho (lib/offline/pack-client.ts).

const VERSION = 'v5';
const SHELL_CACHE = `preparacao-app-${VERSION}`;
const STATIC_CACHE = `preparacao-static-${VERSION}`;
const DYNAMIC_CACHE = `preparacao-dynamic-${VERSION}`;
const CURRENT_CACHES = [SHELL_CACHE, STATIC_CACHE, DYNAMIC_CACHE];

// Apenas recursos públicos (sem dados de utilizador) na instalação.
const SHELL_URLS = [
  '/',
  '/entrar',
  '/manifest.json',
  '/favicon.ico',
  '/favicon/android-chrome-192x192.png',
  '/favicon/android-chrome-512x512.png',
  '/favicon/apple-touch-icon.png',
];

const OFFLINE_HTML = `<!DOCTYPE html>
<html lang="pt">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Sem ligação — Preparação Inteligente</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #F8F9FC; color: #0f172a; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; text-align: center; padding: 16px; }
    .card { background: #fff; border: 1px solid #e2e8f0; padding: 28px 22px; border-radius: 16px; max-width: 420px; }
    h1 { font-size: 19px; margin: 0 0 8px; color: #1B3A6B; }
    p { font-size: 14px; color: #475569; line-height: 1.6; margin: 0 0 20px; }
    .btn { background: #1B3A6B; color: #fff; border: none; padding: 13px 22px; font-weight: 700; border-radius: 10px; cursor: pointer; font-size: 14px; }
    @media (prefers-color-scheme: dark) { body { background: #0A0F1E; color: #f8fafc; } .card { background: #111827; border-color: #1f2937; } h1 { color: #4FC3F7; } p { color: #94a3b8; } .btn { background: #4FC3F7; color: #0A0F1E; } }
  </style>
</head>
<body>
  <div class="card">
    <h1>Esta página ainda não foi guardada</h1>
    <p>Sem internet, só abrem as páginas que guardaste para uso offline. Volta ao painel ou tenta novamente quando tiveres ligação.</p>
    <button class="btn" onclick="location.href='/student-hub'">Ir para o painel</button>
  </div>
</body>
</html>`;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => Promise.allSettled(SHELL_URLS.map((url) => cache.add(url))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((name) => !CURRENT_CACHES.includes(name)).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

function pageKey(url) {
  const u = new URL(url, self.location.origin);
  return new Request(u.origin + u.pathname);
}

function isRscRequest(request, url) {
  return request.headers.get('RSC') === '1' || url.searchParams.has('_rsc');
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok && response.type === 'basic') {
    const copy = response.clone();
    caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
  }
  return response;
}

async function staleWhileRevalidate(request) {
  const cached = await caches.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response.ok && response.type === 'basic') {
        const copy = response.clone();
        caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
      }
      return response;
    })
    .catch(() => null);
  return cached || (await network) || new Response('', { status: 504 });
}

async function navigate(request) {
  try {
    const response = await fetch(request);
    // Só se guardam páginas completas e bem-sucedidas (sem redirecções).
    if (response.ok && response.type === 'basic' && !response.redirected) {
      const copy = response.clone();
      caches.open(DYNAMIC_CACHE).then((cache) => cache.put(pageKey(request.url), copy)).catch(() => {});
    }
    return response;
  } catch {
    const cached =
      (await caches.match(pageKey(request.url))) ||
      (await caches.match(request, { ignoreSearch: true })) ||
      (await caches.match(pageKey('/student-hub')));
    return cached || new Response(OFFLINE_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;
  if (isRscRequest(request, url)) return;

  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(cacheFirst(request));
    return;
  }
  if (request.mode === 'navigate') {
    event.respondWith(navigate(request));
    return;
  }
  if (url.pathname.startsWith('/_next/')) return; // imagens optimizadas, dados internos
  event.respondWith(staleWhileRevalidate(request));
});

// Guarda páginas para uso offline e, a partir do HTML de cada uma, os
// ficheiros JS/CSS de que dependem.
async function precachePages(urls) {
  const pages = await caches.open(DYNAMIC_CACHE);
  const statics = await caches.open(STATIC_CACHE);
  const assetUrls = new Set();
  let saved = 0;

  for (const url of urls) {
    try {
      const response = await fetch(url, { credentials: 'same-origin' });
      if (!response.ok || response.redirected) continue;
      const html = await response.clone().text();
      await pages.put(pageKey(url), response);
      saved += 1;
      for (const match of html.matchAll(/\/_next\/static\/[^"'\s)\\]+/g)) assetUrls.add(match[0]);
    } catch {
      // página indisponível: continua com as restantes
    }
  }

  await Promise.allSettled(
    [...assetUrls].map(async (asset) => {
      if (await statics.match(asset)) return;
      const response = await fetch(asset);
      if (response.ok) await statics.put(asset, response);
    }),
  );
  return { saved, assets: assetUrls.size };
}

self.addEventListener('message', (event) => {
  const data = event.data || {};

  if (data.type === 'PRE_CACHE_MATERIAL') {
    const urls = [...new Set(data.urls || [])]
      .filter((value) => typeof value === 'string')
      .map((value) => new URL(value, self.location.origin))
      .filter((u) => u.origin === self.location.origin && !u.pathname.startsWith('/api/'))
      .map((u) => u.toString());

    event.waitUntil(
      precachePages(urls)
        .then(({ saved, assets }) => {
          event.ports[0]?.postMessage({ status: saved === urls.length ? 'success' : saved > 0 ? 'partial' : 'error', count: saved, assets });
        })
        .catch((err) => event.ports[0]?.postMessage({ status: 'error', error: String(err) })),
    );
  }

  // Logout: as páginas guardadas podem conter dados da sessão.
  if (data.type === 'CLEAR_USER_CACHES') {
    event.waitUntil(caches.delete(DYNAMIC_CACHE));
  }
});
