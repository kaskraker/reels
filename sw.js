// bewaart video's en foto's op het toestel zodat ze meteen laden
var CACHE = "reels-media-v1";
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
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
