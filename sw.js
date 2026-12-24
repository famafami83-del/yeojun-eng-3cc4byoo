// 여준이 영어 1호선 — 오프라인 캐시용 서비스 워커 (GitHub Pages/Cloudflare Pages 같은 https 에서만 동작)
// v9: 🎫 40일 도장판 — 토스트가 도장 칸 터치를 막지 않게 pointer-events:none (sw.js 내용 변경으로 재설치 유도)
const CACHE = 'yeojun-eng-1sem-v9';
const SHELL = ['./', './index.html', './data.js', './subway_data.js', './manifest.json', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()).catch(() => {}));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // 폰트 CDN 등은 네트워크 그대로
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
