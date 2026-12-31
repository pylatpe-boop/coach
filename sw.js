const CACHE = "coach-v49";
const FILES = ["./", "index.html", "styles.css", "store.js", "rules.js", "app.js", "exercises.js", "equipment.js", "timer.js", "loads.js", "welcome.js", "session.js", "free.js", "agenda.js", "edit.js", "cycle.js", "dashboard.js", "exdata.js", "program.js", "routes.js", "preview.js", "analysis.js", "coach.js", "mine.js", "challenge.js", "power.js", "ready.js", "body.js", "body3d.js", "settings.js", "manifest.webmanifest", "icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" }))))); self.skipWaiting(); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("coach-") && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request))));
