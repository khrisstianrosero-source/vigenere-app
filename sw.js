// Versión de la app - Cambia esto cuando actualices
const CACHE_NAME = 'vigenere-v1.0.0';

// Recursos que se van a cachear
const urlsToCache = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// Instalación del Service Worker
self.addEventListener('install', function(event) {
  console.log('✅ Service Worker instalando...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function(cache) {
        console.log('✅ Cache abierto');
        return cache.addAll(urlsToCache);
      })
      .catch(function(err) {
        console.log('❌ Error al cachear:', err);
      })
  );
  self.skipWaiting();
});

// Activación del Service Worker
self.addEventListener('activate', function(event) {
  console.log('✅ Service Worker activado');
  event.waitUntil(
    caches.keys().then(function(cacheNames) {
      return Promise.all(
        cacheNames.map(function(cacheName) {
          if (cacheName !== CACHE_NAME) {
            console.log('🗑️ Eliminando cache antiguo:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  return self.clients.claim();
});

// Interceptar peticiones
self.addEventListener('fetch', function(event) {
  console.log('📡 Fetch:', event.request.url);
  event.respondWith(
    caches.match(event.request)
      .then(function(response) {
        // Si está en cache, devolverlo
        if (response) {
          console.log('📦 Cache hit:', event.request.url);
          return response;
        }
        
        // Si no está en cache, ir a la red
        console.log('🌐 Fetch desde red:', event.request.url);
        return fetch(event.request)
          .then(function(response) {
            // Verificar que la respuesta sea válida
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }
            
            // Clonar la respuesta para cachearla
            var responseToCache = response.clone();
            caches.open(CACHE_NAME)
              .then(function(cache) {
                cache.put(event.request, responseToCache);
              });
            
            return response;
          })
          .catch(function() {
            // Si falla la red, devolver página de error
            console.log('❌ Error de red para:', event.request.url);
          });
      })
  );
});

// Notificaciones push (opcional)
self.addEventListener('push', function(event) {
  var title = 'Vigenère Cipher';
  var options = {
    body: event.data.text(),
    icon: 'icon-192.png',
    badge: 'icon-192.png'
  };
  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});