/* Works offline: everything is saved on first visit. Online, the newest version always wins. */
const C = "study-v3";
const ALL = ["./", "style.css", "manifest.webmanifest", "privacy.html", "js/library.js", "js/library2.js", "js/store.js", "js/extra.js", "js/app.js", "fonts/body.woff2", "fonts/hand.woff2", "icons/icon-192.png", "icons/icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(ALL.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));
/* only this app's old copies are removed: other apps on the same address keep theirs */
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("study-") && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => { const q = e.request, u = new URL(q.url); if (q.method !== "GET" || u.origin !== location.origin) return;
  const key = q.mode === "navigate" && !u.pathname.endsWith(".html") ? "./" : q;
  const saved = () => caches.open(C).then(c => c.match(key, { ignoreSearch: true }));
  if (/\/(fonts|lib|icons)\//.test(u.pathname)) { e.respondWith(saved().then(r => r || fetch(q))); return }
  e.respondWith((async () => { const net = fetch(q).then(r => { if (r.ok) { const x = r.clone(); caches.open(C).then(c => c.put(key, x)) } return r });
    const slow = new Promise(ok => setTimeout(ok, 3500)); try { const r = await Promise.race([net, slow]); if (r) return r; net.catch(() => {}); return await saved() || await net } catch (x) { return await saved() || Response.error() } })()) });
