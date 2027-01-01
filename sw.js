/* Keeps a copy of the game on the device, so it opens with no internet.
   It only looks after the game's own files. Progress and papers are kept somewhere else, and nothing here can reach them.
   The list below is written by: node tests/app-files.js   (run it before every release) */
const FILES = {
  'index.html': '3b73ae9a44e96cb4',
  'manifest.webmanifest': 'e8c51accc9a05a2a',
  'icons/icon-180.png': 'ab299e9bc0ee0538',
  'css/fonts.css': '68f8e478b218bd0d',
  'css/theme.css': 'ee46f823408a1204',
  'css/geo.css': 'df779271ddcb774c',
  'css/more.css': '0dca32c919e2c965',
  'css/isle.css': '46baf615f34f9362',
  'js/maths.js': '7a1ba728aa874517',
  'js/core.js': '6c1521f3ae26a051',
  'js/look.js': '94ce85633ebf5c36',
  'js/sound.js': '357e0bb020bc20b5',
  'js/figs.js': 'bd24f6880db5c7f2',
  'js/pics.js': 'd1779efe50726ec1',
  'content/maps.js': 'f6897f0ae8d531e8',
  'js/geo.js': 'fddb59cd3c5f9d27',
  'content/topics.js': '4c31fd5cc2cb4bff',
  'content/places.js': '8d1b83d62f461495',
  'content/places2.js': 'b619d9b5c5527492',
  'content/skills.js': 'd2a8ee691c3b6ff8',
  'js/bank.js': '8ccc507d81f6d162',
  'content/quick.js': '399fe4f75471e495',
  'content/written.js': '7f231d03ef16142f',
  'content/quick2.js': 'fc14ecd84fc63081',
  'content/written2.js': 'a46d054cca1805bb',
  'content/words.js': '381855e369e350b9',
  'content/cards.js': '221c12aa1459e9f3',
  'content/methods.js': '47a52dc93643286a',
  'js/hand.js': '2638eb49cf6974d3',
  'js/ink.js': '391d48ae81308a95',
  'js/ui.js': '68e5dca201defbc1',
  'js/write.js': 'f41dfa9ad4d94ee3',
  'js/learn.js': '638ce3c0abb54abc',
  'js/games.js': '274022760492f8ff',
  'js/field.js': 'acaa4bae84bce3b9',
  'js/split.js': 'eb67369ea59d60d2',
  'js/papers.js': '5bb05143e54eb656',
  'js/past.js': '17b023e810efad58',
  'js/plan.js': '142bf220c6f56e30',
  'js/isle-land.js': '5e87eda758d62aba',
  'js/isle-town.js': 'cea0f6ff907611df',
  'js/isle-gl.js': '7083258eefa62a35',
  'js/isle-art.js': '0ace16fdc89c6577',
  'js/isle-view.js': 'ec362dd0e47f5a25',
  'js/isle.js': '3a47938a662ada68',
  'js/isle-scenes.js': '07407fb45a0ce937',
  'content/rounds.js': '2e216fd66fe19f9e',
  'js/isle-rounds.js': 'e5ce0f7e771ef9d4',
  'js/start.js': '5c5cc24e41117663',
  'js/app.js': '1c8f0c6a4f1775d3',
  'lib/pdf.min.js': '978fd1b2d134a98e',
  'lib/pdf.worker.min.js': '38cde5311957b86b',
  'icons/icon-192.png': '67c604791ec9f8f0',
  'icons/icon-512.png': 'ecf5c867f8327711'
};
const VERSION = '885a2f6bf1';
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
