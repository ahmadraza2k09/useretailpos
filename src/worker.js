const prefix = `shopkeeper-${self.registration.scope}-`
const cacheName = prefix + VERSION
const absolute = path => new URL(path, self.registration.scope).href
const shell = absolute('index.html')
const resources = new Set(ASSETS.map(absolute))
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll([...resources].map(url => new Request(url, { cache: 'reload' })))).then(() => self.skipWaiting()))
})
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key)))).then(() => self.clients.claim()))
})
self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return
  if (request.mode === 'navigate') {
    event.respondWith(caches.open(cacheName).then(cache => cache.match(shell)).then(response => response || fetch(request)))
  } else if (resources.has(request.url)) {
    event.respondWith(caches.open(cacheName).then(cache => cache.match(request)).then(response => response || fetch(request)))
  }
})
