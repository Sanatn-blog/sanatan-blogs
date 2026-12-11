// Removes the service worker this site used to have. It kept the first copy of
// every article, its comments and its likes, and showed that copy for good.
// Browsers that still have it fetch this file on their next visit. Keep it here
// until they have all had the chance to.
self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.map((name) => caches.delete(name))))
      .then(() => self.registration.unregister()),
  );
});
