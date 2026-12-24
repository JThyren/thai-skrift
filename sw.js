// Service worker: gör appen tillgänglig offline.
// Nätverket först (så att nya versioner syns direkt), cache som reserv.
const CACHE = 'thai-skrift-v13';
const AUDIO = 'thai-skrift-ljud-v1'; // byt namn om ljudfilerna görs om
const SHELL = [
  './', './index.html', './css/style.css', './manifest.webmanifest',
  './js/app.js', './js/data.js', './js/store.js', './js/speech.js', './js/tones.js',
  './audio/index.json',
  './icons/icon.svg', './icons/icon-192.png', './icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== AUDIO).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin && url.pathname.endsWith('.mp3')) { e.respondWith(audio(req)); return; }
  const cacheable = url.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!cacheable) return;
  e.respondWith(
    // no-cache: fråga alltid servern, annars kan webbläsaren ge en gammal version i 10 minuter
    (url.origin === location.origin ? fetch(req.url, { cache: 'no-cache' }) : fetch(req))
      .then((res) => {
        if (res.ok || res.type === 'opaque') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }))
  );
});

// Ljud: cache först, så att det går snabbt och fungerar offline efter första lyssningen.
// Safari ber om delar av filen (Range), så svaret måste kunna delas upp.
async function audio(req) {
  const cache = await caches.open(AUDIO);
  let res = await cache.match(req.url);
  if (!res) {
    res = await fetch(req.url);
    if (!res.ok) return res;
    await cache.put(req.url, res.clone());
  }
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || '');
  if (!range) return res;
  const buf = await res.arrayBuffer();
  const from = +range[1];
  const to = Math.min(range[2] ? +range[2] : Infinity, buf.byteLength - 1);
  return new Response(buf.slice(from, to + 1), {
    status: 206,
    headers: {
      'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes',
      'Content-Length': `${to - from + 1}`, 'Content-Range': `bytes ${from}-${to}/${buf.byteLength}`,
    },
  });
}
