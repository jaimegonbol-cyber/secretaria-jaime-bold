// Service worker mínimo: guarda só a "casca" do app. Nunca guarda dados do estudante (chamadas ao Supabase passam direto pela rede).
const CACHE = 'portal-jaime-bold-v9';
const CASCA = ['portal.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CASCA)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if(e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); return r; }).catch(() => caches.match(e.request)));
});

// Avisos no celular (push). O texto vem curto e sem dados sensíveis; os detalhes só aparecem dentro do aplicativo.
self.addEventListener('push', (e) => {
  let d = {}; try{ d = e.data ? e.data.json() : {}; }catch(_){ d = { titulo: 'Escola Jaime Bold', corpo: 'Você tem um novo aviso.' }; }
  e.waitUntil(self.registration.showNotification(d.titulo || 'Escola Jaime Bold', { body: d.corpo || '', icon: 'icon-192.png', badge: 'icon-192.png', tag: d.tag || undefined, data: { url: d.url || './portal.html' } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(lista => {
    for(const c of lista){ if('focus' in c) return c.focus(); }
    return self.clients.openWindow((e.notification.data && e.notification.data.url) || './portal.html');
  }));
});
