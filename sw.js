/* Retired, 1 Jan 2027. This script used to keep copies of the site on the
   phone, and one failed load showed Rick the new page with an old style
   file. It now throws its own copies away and removes itself. Keep this
   file at this address: a phone that still has the old one gets this one
   the next time it opens the site. Never put a fetch handler back. */
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k.indexOf("rt-") === 0; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.registration.unregister(); })
  );
});
