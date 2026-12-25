// Ametista: joga sem internet.
// Com internet, sempre busca a versão mais nova (e atualiza a cópia); sem internet, ou se ela demorar, usa a cópia do aparelho.
const CACHE = 'ametista-v1';
const ARQUIVOS = ['./', 'manifest.json', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('ametista-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const chave = r.mode === 'navigate' ? './' : r;
  const rede = fetch(r.mode === 'navigate' ? new Request(r.url, { cache: 'no-cache' }) : r).then((resp) => {
    if (resp.ok) { const copia = resp.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(chave, copia))); }
    return resp;
  });
  e.respondWith((async () => {
    const guardado = await caches.match(chave);
    if (!guardado) return rede;
    const espera = new Promise((ok) => setTimeout(() => ok(null), 4000));
    const resp = await Promise.race([rede.catch(() => null), espera]);
    if (resp && resp.ok) return resp;
    rede.catch(() => {});
    return guardado;
  })());
});
