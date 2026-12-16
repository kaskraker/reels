// bewaart video's en foto's op het toestel zodat ze meteen laden
var CACHE = "reels-media-v2";
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  // oude caches opruimen, dan de pagina meteen overnemen
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== "GET" || !/\/videos\//.test(url.pathname) || e.request.headers.get("range")) return;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(e.request).then(function (hit) {
      return hit || fetch(e.request).then(function (res) {
        if (res.ok && res.status === 200) c.put(e.request, res.clone());
        return res;
      });
    });
  }));
});
