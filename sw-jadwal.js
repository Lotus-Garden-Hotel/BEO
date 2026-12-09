// Service worker — Jadwal Event BEO PWA (scope khusus jadwal.html)
const CACHE = "jadwal-beo-v1";
const SHELL = ["/BEO/jadwal.html", "/BEO/jadwal.webmanifest"];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => Promise.allSettled(SHELL.map(url => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  // Data event (GAS) selalu dari jaringan, tidak pernah di-cache.
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(event.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(cache => cache.put(event.request, copy));
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  event.waitUntil(clients.openWindow("/BEO/jadwal.html"));
});

self.addEventListener("periodicsync", event => {
  if (event.tag === "beo-daily") {
    event.waitUntil(self.registration.showNotification("Check BEO Online", {
      body: "Ketuk untuk melihat event hari ini.",
      tag: "beo-daily",
      data: { url: "/BEO/jadwal.html" }
    }));
  }
});
