// Retired service worker.
// The site used to register a PWA service worker (from the old Hostly dashboard)
// for every visitor. This version replaces it: it clears its caches and unregisters
// itself, so returning browsers go back to plain network requests.
// Safe to delete this file once old registrations have expired (a few months).

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys()
      await Promise.all(names.map((name) => caches.delete(name)))
      await self.registration.unregister()
    })()
  )
})
