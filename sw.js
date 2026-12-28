/* 反复听 · Service Worker（离线壳 + 章节音频缓存） */
const VER = 'recite-v5';
const SHELL = VER + '-shell';
const AUDIO = 'recite-audio-v1';
const FIG = 'recite-fig-v1';
const SHELL_FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL);
    await c.addAll(SHELL_FILES.map(u => new Request(u, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== SHELL && k !== AUDIO && k !== FIG).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (_) { return; }

  // 1) 音频与配图（同源 /assets/ch/、/assets/w/、/assets/fig/）：缓存优先；未命中则边取边存
  const isFig = url.origin === location.origin && /^\/assets\/fig\//.test(url.pathname);
  if (url.origin === location.origin && (/^\/assets\/(ch|w)\//.test(url.pathname) || isFig)) {
    e.respondWith((async () => {
      const hit = await caches.match(req.url);
      if (hit) {
        const h = new Headers(hit.headers);
        h.set('x-sw', 'mem');
        return new Response(hit.body, { status: 200, statusText: 'OK', headers: h });
      }
      const r = await fetch(req);
      if (r && r.status === 200 && r.type !== 'opaque') {
        const copy = r.clone();
        caches.open(isFig ? FIG : AUDIO).then(c => c.put(req.url, copy)).catch(() => {});
      }
      return r;
    })());
    return;
  }

  // 2) 同源以外的资源（字体等）：不接管
  if (url.origin !== location.origin) return;

  // 3) 页面导航：先用缓存立刻出页面，同时后台静默更新
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      const cached = await caches.match('./index.html', { ignoreSearch: true });
      const net = fetch(req, { cache: 'no-cache' }).then(r => {
        if (r && r.ok) caches.open(SHELL).then(c => c.put('./index.html', r.clone())).catch(() => {});
        return r;
      }).catch(() => null);
      if (cached) { e.waitUntil(net); return cached; }
      const r = await net;
      return r || new Response('离线且没有缓存，请先联网打开一次。', { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    })());
    return;
  }

  // 4) 同源静态资源：缓存优先
  e.respondWith((async () => {
    const hit = await caches.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try { return await fetch(req); } catch (_) { return new Response('', { status: 504 }); }
  })());
});
