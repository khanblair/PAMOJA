/* Keeps only same-origin GET responses on this device. */
const CACHE_NAME = "pamoja-shell-v1";
let isUpdate = false;
const SHELL_PATHS = ["/", "/register/", "/tickets/", "/offline/"];
const scopeURL = new URL(self.registration.scope);
const scoped = (path) => new URL(path.replace(/^\//, ""), scopeURL);

async function cacheShell() {
  const cache = await caches.open(CACHE_NAME);
  await Promise.all(
    SHELL_PATHS.map(async (path) => {
      const url = scoped(path);
      const response = await fetch(url, { cache: "reload" });
      if (!response.ok) throw new Error(`Could not cache ${url.pathname}`);
      await cache.put(url, response.clone());
      const html = await response.text();
      const assetPaths = [...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)]
        .map((match) => new URL(match[1], url))
        .filter(
          (asset) =>
            asset.origin === scopeURL.origin && /\.(?:js|css|woff2?)$/i.test(asset.pathname),
        );
      await Promise.all(
        assetPaths.map(async (asset) => {
          const assetResponse = await fetch(asset);
          if (!assetResponse.ok) throw new Error(`Could not cache ${asset.pathname}`);
          await cache.put(asset, assetResponse);
        }),
      );
    }),
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      isUpdate = Boolean(self.registration.active);
      await cacheShell();
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      const updated = names.some((name) => name.startsWith("pamoja-shell-") && name !== CACHE_NAME);
      await Promise.all(
        names
          .filter((name) => name.startsWith("pamoja-shell-") && name !== CACHE_NAME)
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
      if (updated || isUpdate) {
        const clients = await self.clients.matchAll({
          type: "window",
          includeUncontrolled: true,
        });
        clients.forEach((client) => client.postMessage({ type: "PAMOJA_UPDATE_READY" }));
      }
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (
    request.method !== "GET" ||
    url.origin !== scopeURL.origin ||
    url.pathname.startsWith("/api/") ||
    url.pathname.includes("webpack-hmr")
  )
    return;

  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        try {
          const response = await fetch(request);
          if (response.ok) {
            const key = new URL(request.url);
            key.search = "";
            await cache.put(key, response.clone());
          }
          return response;
        } catch {
          const normalized = new URL(request.url);
          if (!normalized.pathname.endsWith("/")) normalized.pathname += "/";
          return (
            (await cache.match(request, { ignoreSearch: true })) ||
            (await cache.match(normalized)) ||
            (await cache.match(scoped("offline/"))) ||
            Response.error()
          );
        }
      })(),
    );
    return;
  }

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      if (url.pathname.startsWith("/_next/static/")) {
        const hit = await cache.match(request);
        if (hit) return hit;
      }
      try {
        const response = await fetch(request);
        if (response.ok && response.type === "basic") await cache.put(request, response.clone());
        return response;
      } catch {
        return (await cache.match(request)) || Response.error();
      }
    })(),
  );
});
