"use strict";
/* Service worker: keeps a copy of every app file so the app opens without a network.

   IMPORTANT: the browser keeps using the saved copy until this version changes.
   Change CACHE_VERSION every time you change ANY file, including model.onnx. */
const CACHE_VERSION = "v1";
const CACHE_PREFIX = "leaf-check-";
const CACHE_NAME = CACHE_PREFIX + CACHE_VERSION;

const FILES = [
  "./",
  "index.html",
  "style.css",
  "app.js",
  "manifest.webmanifest",
  "classes.json",
  "model.onnx",
  "icon-192.png",
  "icon-512.png",
  "ort/ort.wasm.min.js",
  "ort/ort-wasm-simd-threaded.mjs",
  "ort/ort-wasm-simd-threaded.wasm"
];

/* Download one file and check that it is really that file. */
async function download(path) {
  // "no-cache" asks the server whether the file changed, so old copies are never saved.
  const response = await fetch(path, { cache: "no-cache" });
  const isPage = path === "./" || path === "index.html";
  const type = response.headers.get("content-type") || "";
  // Some hosts answer a missing file with an HTML page and "200 OK".
  if (!response.ok || (!isPage && type.includes("text/html"))) {
    throw new Error("Cannot save for offline use: " + path);
  }
  // Browsers refuse redirected responses for page loads, so store a clean copy.
  if (response.redirected) {
    return new Response(await response.blob(), { headers: { "content-type": type } });
  }
  return response;
}

/* INSTALL: all files or nothing. If one is missing the install fails, and the
   browser tries again on the next visit. A half-working offline app is never saved. */
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const responses = await Promise.all(FILES.map(download));
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(FILES.map((path, i) => cache.put(path, responses[i])));
    await self.skipWaiting();
  })());
});

/* ACTIVATE: delete caches from older versions of this app only. */
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    const old = names.filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME);
    await Promise.all(old.map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

/* FETCH: cache first, network second. */
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const saved = await cache.match(request, { ignoreSearch: true, ignoreVary: true });
    if (saved) return saved;
    try {
      return await fetch(request);
    } catch (error) {
      // Offline page load of an address we did not save: open the app itself.
      const page = request.mode === "navigate" && await cache.match("index.html");
      return page || Response.error();
    }
  })());
});
