// Spanish SayHi service worker: makes repeat visits fast. Own cache name/prefix: the English app shares this origin and its
// worker deletes only "englishsayhi-*" caches, and this one deletes only "spanishsayhi-*" ones.
const CACHE = "spanishsayhi-v4";
// Served from a sub-path on GitHub Pages: derive the base from the registration scope ("/spanish-sayhi/" -> "/spanish-sayhi").
const BASE = new URL(self.registration.scope).pathname.replace(/\/$/, "");

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(Promise.resolve());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith("spanishsayhi-") && key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim()),
  );
});

// Do not intercept navigations. Caching HTML shells made iPhone Safari stay on "Đang mở bài...".
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow(BASE + "/"));
});

function cacheFirst(request) {
  return caches.open(CACHE).then((cache) =>
    cache.match(request).then((hit) => hit || fetch(request).then((response) => {
      if (response.ok) cache.put(request, response.clone()).catch(() => undefined);
      return response;
    })),
  );
}

// Answer from the cache at once and refresh it in the background (course data, media bundles, stills, voice clips).
function staleWhileRevalidate(request, event) {
  return caches.open(CACHE).then((cache) =>
    cache.match(request).then((hit) => {
      const network = fetch(request).then((response) => {
        if (response.ok) cache.put(request, response.clone()).catch(() => undefined);
        return response;
      });
      if (hit) {
        event.waitUntil(network.catch(() => undefined));
        return hit;
      }
      return network;
    }),
  );
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || request.mode === "navigate" || request.headers.has("range")) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const path = url.pathname;
  if (path === BASE + "/sw.js" || !path.startsWith(BASE + "/")) return;
  const rest = path.slice(BASE.length);
  if (rest.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request).catch(() => fetch(request)));
    return;
  }
  if (/^\/(course\/[^/]+\.json|bai-khoa\/[^/]+\.(bin|webp)|audio\/[^/]+\.mp3|fonts\/[^/]+\.woff2|icons\/[^/]+\.png)$/.test(rest)) {
    event.respondWith(staleWhileRevalidate(request, event).catch(() => fetch(request)));
  }
});
