/* Keeps a copy of the game on the device, so it opens with no internet.
   It only looks after the game's own files. Progress and papers are kept somewhere else, and nothing here can reach them.
   The list below is written by: node tests/app-files.js   (run it before every release) */
const FILES = {
  'index.html': '63577045240b4e68',
  'manifest.webmanifest': 'e8c51accc9a05a2a',
  'icons/icon-180.png': 'ab299e9bc0ee0538',
  'css/fonts.css': '68f8e478b218bd0d',
  'css/theme.css': 'ee46f823408a1204',
  'css/geo.css': 'e420824869a95112',
  'js/maths.js': '7a1ba728aa874517',
  'js/core.js': '1c9889f6201eee5b',
  'js/look.js': '53ba9e105e8c6b4d',
  'js/sound.js': '357e0bb020bc20b5',
  'js/figs.js': '3cb7aa1da78948af',
  'content/topics.js': 'bd2338bbdd5ad386',
  'content/skills.js': '540d63898be0bd68',
  'js/bank.js': 'ef62232b9eb43f7c',
  'js/ui.js': 'f25ddc3f73d9fddf',
  'js/app.js': '1c8f0c6a4f1775d3',
  'lib/pdf.min.js': '978fd1b2d134a98e',
  'lib/pdf.worker.min.js': '38cde5311957b86b',
  'icons/icon-192.png': '67c604791ec9f8f0',
  'icons/icon-512.png': 'ecf5c867f8327711'
};
const VERSION = '6e738cfe8a';
/* BizQuest shares this web address. Only caches that start with this name are ever opened or cleared */
const PRE = 'geoquest-files-', NAME = PRE + VERSION, HERE = self.registration.scope;

const hex = b => Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 16);
const right = async (r, want) => r && r.ok && hex(await crypto.subtle.digest('SHA-256', await r.clone().arrayBuffer())) === want;

/* The page itself is asked for as "./". Some hosts send index.html on to "./", and a browser refuses to open a saved page that was sent on. */
const at = f => new URL(f === 'index.html' ? './' : f, HERE).href;
const plain = async r => r.redirected ? new Response(await r.blob(), { status: r.status, headers: r.headers }) : r;

/* fetch every file, reusing any that has not changed. If one is missing or wrong, the old version simply carries on. */
const mine = async url => { for (const n of await caches.keys()) if (n.startsWith(PRE)) { const r = await (await caches.open(n)).match(url); if (r) return r; } };
async function fill() {
  const c = await caches.open(NAME);
  await Promise.all(Object.keys(FILES).map(async f => {
    const url = new URL(f, HERE).href, want = FILES[f]; let r = await mine(url);
    if (!(await right(r, want))) { r = await plain(await fetch(at(f) + '?v=' + want, { cache: 'no-store' })); if (!(await right(r, want))) throw new Error('not ready: ' + f); }
    await c.put(url, r);
  }));
}
self.addEventListener('install', e => e.waitUntil(fill()));
self.addEventListener('message', e => { if (e.data === 'use the new version') self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil((async () => { for (const n of await caches.keys()) if (n.startsWith(PRE) && n !== NAME) await caches.delete(n); await self.clients.claim(); })()));

self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || !u.href.startsWith(HERE)) return;
  let f = u.pathname.slice(new URL(HERE).pathname.length); if (!f) f = 'index.html';
  if (!Object.prototype.hasOwnProperty.call(FILES, f)) return;
  e.respondWith(caches.open(NAME).then(c => c.match(new URL(f, HERE).href)).then(r => r || fetch(q)));
});
