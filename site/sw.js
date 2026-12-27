// AI Metro works without internet: the whole app is kept on the phone, and replaced as one piece when a new version is out.
// Made by tools/build.py from tools/sw.template.js. Do not edit site/sw.js by hand.
const APP = 'aimetro-app-c77a4aa5db', FILES = ["./", "app.css", "data/ap.json", "data/bank.json", "data/be.json", "data/cl.json", "data/cv.json", "data/da.json", "data/fr.json", "data/ge.json", "data/index.json", "data/jb.json", "data/job.json", "data/lab.json", "data/lm.json", "data/ma.json", "data/ml.json", "data/nn.json", "data/op.json", "data/py.json", "data/rl.json", "data/sa.json", "data/sd.json", "data/st.json", "data/tr.json", "data/tx.json", "data/widgets.json", "fonts/OFL-Cabin.txt", "fonts/OFL-HammersmithOne.txt", "fonts/cabin-ext.woff2", "fonts/cabin-i-ext.woff2", "fonts/cabin-i.woff2", "fonts/cabin.woff2", "fonts/hammersmith-ext.woff2", "fonts/hammersmith.woff2", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "js/art.js", "js/audio.js", "js/exercise.js", "js/figures.js", "js/job.js", "js/kit.js", "js/lab.js", "js/lesson.js", "js/listen.js", "js/main.js", "js/me.js", "js/practice.js", "js/pyworker.js", "js/shell.js", "js/store.js", "js/theme.js", "js/util.js", "js/w-apps.js", "js/w-classic.js", "js/w-code.js", "js/w-data.js", "js/w-gen.js", "js/w-llm.js", "js/w-maths.js", "js/w-ml.js", "js/w-more.js", "js/w-nn.js", "js/w-start.js", "js/w-sys.js", "js/w-text.js", "js/w-vision.js", "js/widgets.js", "manifest.webmanifest"];
const AUDIO = 'aimetro-audio', PY = 'aimetro-py-0.29.0', MISC = 'aimetro-misc';

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(APP);
  // the version in the address makes sure that nothing old comes from a copy on the way
  await Promise.all(FILES.map(async f => {
    const r = await fetch(new Request(`${f}?v=${APP.slice(12)}`, { cache: 'reload' }));
    if (!r.ok) throw new Error(`${f}: ${r.status}`);
    await c.put(f, r);
  }));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  // Other apps live on the same address. Touch only what is ours.
  for (const k of await caches.keys()) if ((k.startsWith('aimetro-app-') && k !== APP) || (k.startsWith('aimetro-py-') && k !== PY)) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url), home = new URL(self.registration.scope);
  if (r.method !== 'GET' || u.origin !== home.origin || !u.pathname.startsWith(home.pathname)) return;
  const p = u.pathname.slice(home.pathname.length);
  if (p.startsWith('audio/') && p.endsWith('.mp3')) e.respondWith(audio(r));
  else if (p === 'audio/index.json') e.respondWith(fresh(r));
  else if (p.startsWith('py/')) e.respondWith(kept(r));
  else e.respondWith(app(r, p));
});

async function app(r, p) {
  const c = await caches.open(APP), hit = await c.match(p === '' || p === 'index.html' || r.mode === 'navigate' ? './' : r, { ignoreSearch: true });
  return hit || fetch(r);
}
async function kept(r) {
  const c = await caches.open(PY), hit = await c.match(r, { ignoreSearch: true });
  if (hit) return hit;
  const res = await fetch(r);
  if (res.ok && res.status === 200) await c.put(r, res.clone());
  return res;
}
async function fresh(r) {
  const c = await caches.open(MISC);
  const net = fetch(r).then(async res => { if (res.ok) await c.put(r, res.clone()); return res; });
  const late = new Promise(ok => setTimeout(ok, 4000));
  try { const res = await Promise.race([net, late]); if (res?.ok) return res; } catch { /* no internet */ }
  return (await c.match(r)) || net.catch(() => new Response('{}', { status: 503 }));
}
// Phones ask for sound in pieces, so a saved recording has to be cut into the piece they want.
async function audio(r) {
  const c = await caches.open(AUDIO); let hit = await c.match(r.url);
  if (!hit) {
    try { return await fetch(r); } catch (e) { hit = await c.match(r.url, { ignoreSearch: true }); if (!hit) throw e; }       // without internet an older recording is better than none
  }
  const want = /bytes=(\d*)-(\d*)/.exec(r.headers.get('range') || ''), b = await hit.blob(), n = b.size;
  if (!want) return new Response(b, { headers: { 'Content-Type': 'audio/mpeg', 'Content-Length': n, 'Accept-Ranges': 'bytes' } });
  const from = want[1] === '' ? Math.max(0, n - +want[2]) : +want[1], to = want[1] !== '' && want[2] ? Math.min(+want[2], n - 1) : n - 1;
  if (from >= n) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${n}` } });
  return new Response(b.slice(from, to + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Content-Length': to - from + 1, 'Content-Range': `bytes ${from}-${to}/${n}`, 'Accept-Ranges': 'bytes' } });
}
