// Pages are network-first: always fresh while online; the cache (recent pages saved at
// install + posts the feed prefetches + every page visited) is only an offline fallback.
// Bump both cache names when page markup changes so offline copies are replaced.
const PAGE_CACHE = 'agent-learning-pages-v5';
const SHELL_CACHE = 'agent-learning-shell-v8';
const scope = new URL(self.registration.scope);
const home = scope.pathname;
const offline = `${home}offline/`;
const manifest = `${home}offline-manifest.json`;
const appAssets = [
  `${home}favicon.svg`,
  `${home}apple-touch-icon.png`,
  `${home}icons/icon-192.png`,
  `${home}icons/icon-512.png`,
  `${home}manifest.webmanifest`,
];

function inScope(url) {
  return url.origin === scope.origin && url.pathname.startsWith(home);
}

function pageKey(url) {
  const key = new URL(url);
  key.search = '';
  key.hash = '';
  return key.href;
}

function isHtml(response) {
  return response.ok && response.headers.get('content-type')?.includes('text/html');
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const shell = await caches.open(SHELL_CACHE);
      await shell.addAll([offline, ...appAssets]);
      await saveRecentPages().catch(() => {}); // offline extras; never block install
    })()
  );
  self.skipWaiting();
});

async function saveRecentPages(onProgress) {
  const response = await fetch(manifest, { cache: 'no-store' });
  if (!response.ok) throw new Error('Could not load offline manifest');
  const { pages } = await response.json();
  if (!Array.isArray(pages) || pages.some((url) => !inScope(new URL(url, scope.origin)))) {
    throw new Error('Invalid offline manifest');
  }

  const cache = await caches.open(PAGE_CACHE);
  for (let index = 0; index < pages.length; index += 5) {
    const batch = pages.slice(index, index + 5);
    const responses = await Promise.all(
      batch.map((path) => fetch(new URL(path, scope.origin), { cache: 'no-store' }))
    );
    if (responses.some((page) => !isHtml(page))) throw new Error('Could not save recent pages');
    await Promise.all(
      batch.map((path, offset) => cache.put(pageKey(new URL(path, scope.origin)), responses[offset]))
    );
    onProgress?.(Math.min(index + batch.length, pages.length), pages.length);
  }
}

self.addEventListener('activate', (event) => {
  event.waitUntil(
    Promise.all([
      caches.keys().then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('agent-learning-') && key !== SHELL_CACHE && key !== PAGE_CACHE)
            .map((key) => caches.delete(key))
        )
      ),
      self.clients.claim(),
    ])
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || !inScope(url) || url.pathname.endsWith('/sw.js')) return;

  if (appAssets.includes(url.pathname)) {
    event.respondWith(caches.match(pageKey(url)).then((saved) => saved || fetch(request)));
    return;
  }

  const navigation = request.mode === 'navigate';
  const page = navigation || url.pathname.endsWith('/');
  if (!page) return;

  event.respondWith(
    (async () => {
      const key = pageKey(url);
      const pages = await caches.open(PAGE_CACHE);
      const cachedPage = async () => (await pages.match(key)) || (await caches.open(SHELL_CACHE)).match(key);
      try {
        const response = await fetchWithTimeout(request, 8000);
        if (isHtml(response)) {
          try {
            await pages.put(key, response.clone());
          } catch {
            // A full device cache should not prevent online reading.
          }
        }
        return response;
      } catch {
        // Offline (or a very slow network): serve the saved copy if there is one.
        const cached = await cachedPage();
        if (cached) return cached;
        if (navigation) return (await caches.match(offline)) || Response.error();
        return Response.error();
      }
    })()
  );
});

function fetchWithTimeout(request, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms);
    fetch(request).then(
      (r) => (clearTimeout(timer), resolve(r)),
      (e) => (clearTimeout(timer), reject(e))
    );
  });
}

self.addEventListener('message', (event) => {
  if (event.data?.type === 'CACHE_POSTS') {
    const paths = Array.isArray(event.data.urls) ? event.data.urls.slice(0, 24) : [];
    event.waitUntil(
      (async () => {
        const urls = [...new Set(paths.map((path) => {
          try {
            const url = new URL(path, scope.origin);
            return inScope(url) && url.pathname.endsWith('/') ? pageKey(url) : null;
          } catch {
            return null;
          }
        }).filter(Boolean))];
        const cache = await caches.open(PAGE_CACHE);
        for (let index = 0; index < urls.length; index += 4) {
          await Promise.all(
            urls.slice(index, index + 4).map(async (url) => {
              if (await cache.match(url)) return;
              try {
                const response = await fetch(url);
                if (isHtml(response)) await cache.put(url, response);
              } catch {
                // The archive page still contains the post if this download fails.
              }
            })
          );
        }
      })()
    );
    return;
  }

});
