/* Service Worker：缓存应用外壳与 EmulatorJS 核心，离线可玩已导入的 ROM */
const CACHE = 'gba-web-v1';
const CORE_ORIGIN = 'https://cdn.emulatorjs.org';

self.addEventListener('install', (event) => {
	event.waitUntil(
		caches.open(CACHE).then((cache) => cache.addAll(['/', '/index.html', '/manifest.webmanifest', '/icon.svg']))
	);
	self.skipWaiting();
});

self.addEventListener('activate', (event) => {
	event.waitUntil(
		caches
			.keys()
			.then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
			.then(() => self.clients.claim())
	);
});

self.addEventListener('fetch', (event) => {
	const url = new URL(event.request.url);

	// EmulatorJS 核心（同源与 CDN）：缓存优先，首次联网后可离线
	if (url.pathname.startsWith('/assets/') || url.origin === CORE_ORIGIN) {
		event.respondWith(
			caches.open(CACHE).then(async (cache) => {
				const hit = await cache.match(event.request);
				if (hit) return hit;
				try {
					const res = await fetch(event.request);
					if (res.ok) cache.put(event.request, res.clone());
					return res;
				} catch {
					return new Response('离线且资源未缓存', { status: 504 });
				}
			})
		);
		return;
	}

	// 应用页面：网络优先，失败回退缓存
	if (event.request.mode === 'navigate') {
		event.respondWith(
			fetch(event.request)
				.then((res) => {
					caches.open(CACHE).then((cache) => cache.put('/index.html', res.clone()));
					return res.clone();
				})
				.catch(() => caches.match('/index.html'))
		);
	}
});
