const CACHE_NAME = 'riviera-v1'
const STATIC_ASSETS = [
  '/',
  '/login',
  '/dashboard',
  '/chamados',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS)
    })
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    })
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  // Only cache GET requests
  if (event.request.method !== 'GET') return

  // Skip API, auth, and Next.js internal requests
  const url = new URL(event.request.url)
  if (
    url.pathname.startsWith('/api') || 
    url.pathname.startsWith('/auth') ||
    url.pathname.startsWith('/_next') ||
    url.search.includes('_rsc') || // Next.js RSC requests
    url.hostname.includes('supabase')
  ) return

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Clone response for caching if it's a valid GET response
        if (response.status === 200 && event.request.method === 'GET') {
          const clone = response.clone()
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, clone)
          })
        }
        return response
      })
      .catch(async () => {
        // Fallback to cache for navigation or static assets
        const cached = await caches.match(event.request)
        if (cached) return cached

        // Special fallback for root navigation if offline
        if (event.request.mode === 'navigate') {
          return caches.match('/')
        }

        return new Response('Offline', { status: 503 })
      })
  )
})
