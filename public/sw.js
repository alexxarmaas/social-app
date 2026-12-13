/* Tramassso: network-only data; cache only the fixed offline document. */
const CACHE = "tramassso-offline-v1";
const OFFLINE = "/tramassso-offline.html";
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const response = await fetch(OFFLINE, {cache:"reload",credentials:"omit",redirect:"error"});
    if (!response.ok || !(response.headers.get("content-type")||"").includes("text/html")) throw Error("Offline shell unavailable");
    const cache = await caches.open(CACHE);
    await cache.put(OFFLINE, response);
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith("tramassso-offline-") && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || request.mode !== "navigate" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(request).catch(async () => {
    const cache = await caches.open(CACHE);
    return await cache.match(OFFLINE) || new Response("Tramassso: sin conexión.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"no-store"}});
  }));
});

/* Generic notifications only; never trust a remote payload as a destination. */
self.addEventListener("push", event => {
  event.waitUntil(self.registration.showNotification("Tramassso", {
    body:"Tienes un aviso de Tramassso. Abre la app para consultarlo.",
    icon:"/pwa-icon/192",
    tag:"tramassso-notification"
  }));
});
self.addEventListener("notificationclick", event => {
  event.notification.close();
  event.waitUntil((async () => {
    const target=new URL("/notifications",self.location.origin).href;
    const windows=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    const existing=windows.find(client=>client.url===target);
    if(existing)return existing.focus();
    return self.clients.openWindow(target);
  })());
});
