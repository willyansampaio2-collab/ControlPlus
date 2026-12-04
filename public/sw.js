// Service worker do PWA ControlPlus.
// - Guarda os arquivos do app (HTML, JS, imagens) para abrir rápido e sem rede.
// - NÃO guarda respostas da API: os dados do usuário sempre vêm do servidor.
const CACHE = "controlplus-v4";
// Pasta onde o app está publicado ("/" localmente, "/ControlPlus/" no GitHub Pages).
const INICIO = new URL(self.registration.scope).pathname;

self.addEventListener("install", (evento) => {
  evento.waitUntil(caches.open(CACHE).then((cache) => cache.addAll([INICIO, `${INICIO}manifest.json`])));
  self.skipWaiting();
});

// Remove caches de versões antigas.
self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches.keys().then((nomes) => Promise.all(nomes.filter((n) => n !== CACHE).map((n) => caches.delete(n)))),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (evento) => {
  const pedido = evento.request;
  const url = new URL(pedido.url);
  // Só arquivos do próprio app; a API fica em outra origem e passa direto.
  if (pedido.method !== "GET" || url.origin !== self.location.origin) return;

  // Páginas: tenta a rede; sem conexão, usa a página inicial guardada.
  if (pedido.mode === "navigate") {
    evento.respondWith(fetch(pedido).catch(() => caches.match(pedido).then((r) => r || caches.match(INICIO))));
    return;
  }

  // Demais arquivos: responde do cache e atualiza em segundo plano.
  evento.respondWith(
    caches.match(pedido).then((guardado) => {
      const daRede = fetch(pedido)
        .then((resposta) => {
          if (resposta.ok) caches.open(CACHE).then((cache) => cache.put(pedido, resposta.clone()));
          return resposta;
        })
        .catch(() => guardado);
      return guardado || daRede;
    }),
  );
});
