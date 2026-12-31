/* The game as an app: full screen, works with no internet, and updates itself.
   Updating only ever swaps the game's own files. Progress (localStorage) and papers (IndexedDB) are never touched here. */
(function () {
  const G = window.G, app = document.getElementById('app'), nav = navigator, linked = !!document.querySelector('link[rel=manifest]');
  const A = G.app = { full: () => nav.standalone === true || matchMedia('(display-mode: standalone)').matches, ready: false };
  const touch = nav.maxTouchPoints > 1, ios = /iPhone|iPad|iPod/.test(nav.userAgent) || (/Mac/.test(nav.userAgent) && touch), chrome = /Chrome|Edg/.test(nav.userAgent);

  /* ---------------- how to install, shown in Settings until it is done ---------------- */
  let offer = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; });
  const HOW = () => ios ? ['Tap **Share**. It’s the square with an arrow. It may be behind the **…** button.', 'Tap **Add to Home Screen**.', 'Open the game from its new icon.'] : /Mac/.test(nav.userAgent) && !chrome ? ['Click **File**, at the top of the screen.', 'Click **Add to Dock**.', 'Open the game from its new icon.'] : ['Open your browser’s menu.', 'Choose **Install** or **Add to Home screen**.', 'Open the game from its new icon.'];
  A.how = () => !linked || A.full() ? '' : `<div class="setcol"><b>Put the game on your device</b><p>It gets its own icon, fills the screen and works with no internet.</p>${offer ? '<button type="button" class="btn main" data-a="install">Install</button>' : `<ol class="how">${HOW().map(t => `<li>${G.T(t)}</li>`).join('')}</ol>`}<p>Do this **first**. Then load your code and add your papers in the app.</p></div>`.replace('**first**', '<b class="in1">first</b>');
  A.bind = () => { const b = G.$('[data-a=install]', app); if (b) b.onclick = async () => { const o = offer; offer = null; if (o) { o.prompt(); await o.userChoice.catch(() => 0); } G.settings(); }; };

  /* ask the browser to keep progress and papers for good */
  if (nav.storage && nav.storage.persist && linked) nav.storage.persisted().then(y => y || nav.storage.persist()).catch(() => 0);

  /* ---------------- no internet, and updates ---------------- */
  if (!linked || !('serviceWorker' in nav) || !/^https?:$/.test(location.protocol)) return;
  let reg = null, going = false; const had = !!nav.serviceWorker.controller, FLAG = 'geoquest-updated';
  const atHome = () => !!G.$('.scr.home', app) && document.getElementById('pop').hidden;
  /* a new version waits until the home screen is showing, so it never interrupts a question */
  const apply = () => { if (going || !reg || !reg.waiting || !nav.serviceWorker.controller || !atHome()) return false; going = true; G.save(); reg.waiting.postMessage('use the new version'); return true; };
  let turned = false; const reload = () => { if (!turned || !atHome()) return; turned = false; G.save(); try { sessionStorage.setItem(FLAG, '1'); } catch (e) { /* only for the message */ } location.reload(); };
  nav.serviceWorker.addEventListener('controllerchange', () => { if (had || going) { turned = true; reload(); } });
  const home = G.home; G.home = function () { home.apply(this, arguments); if (turned) reload(); else apply(); };
  const watch = w => w && w.addEventListener('statechange', () => { if (w.state === 'installed') apply(); if (w.state === 'activated') A.ready = true; });
  const look = () => reg && reg.update().catch(() => 0);
  nav.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => {
    reg = r; A.ready = !!r.active; watch(r.installing); r.addEventListener('updatefound', () => watch(r.installing)); apply();
    /* an app left open is only asleep, so look again whenever it is woken up */
    document.addEventListener('visibilitychange', () => { if (!document.hidden) look(); }); addEventListener('online', look); setInterval(look, 36e5);
  }).catch(() => 0);
  try { if (sessionStorage.getItem(FLAG)) { sessionStorage.removeItem(FLAG); G.toast('The game has been updated'); } } catch (e) { /* only a message */ }
})();
