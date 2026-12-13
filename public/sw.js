// Service worker de l'appli (PWA) : l'appli s'ouvre même avec un réseau capricieux.
// Pages : réseau d'abord, sinon la dernière version en cache. Fichiers du site (JS, CSS, images, polices) :
// cache d'abord (leurs noms changent à chaque mise en ligne). Les appels à Supabase ne sont jamais mis en cache.
const CACHE = "mdp-v2";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["/", "/manifest.webmanifest", "/icons/icon-192.png"])));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put("/", copy));
      return res;
    }).catch(() => caches.match("/")));
    return;
  }
  if (/\.(js|css|png|jpg|svg|woff2?|webmanifest)$/.test(url.pathname)) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      // Jamais de page HTML gardée à la place d'un fichier (adresse inconnue renvoyée vers index.html par Vercel).
      if (res.ok && !(res.headers.get("content-type") || "").includes("text/html")) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    })));
  }
});
