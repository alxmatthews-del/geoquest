/* Light, dark, or the same as the device. The colours themselves are in css/theme.css.
   index.html puts .dk on the page before anything is drawn, so nothing flashes white. This file keeps it right after that. */
(function () {
  const G = window.G, $ = G.$, $$ = G.$$, KEY = 'geoquest-look', root = document.documentElement, app = document.getElementById('app'), night = window.matchMedia && matchMedia('(prefers-color-scheme: dark)');
  const L = G.look = {}, set = () => (G.S && G.S.set) || {}, saved = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const want = () => { const v = set().look || saved(); return v === 'dark' || (v !== 'light' && !!night && night.matches); };
  L.want = want; const has = () => root.classList.contains('dk');
  /* an exam screen that should look like the real white paper: a real exam unless dark was turned on there, or any exam screen after "White page" */
  const exam = () => { const s = $('.scr.xm', app), P = G.S && G.S.past; if (!s || !P) return null; const t = (P.sits || {})[P.cur]; return { real: !!(t && !t.chk && !t.quick && t.ph === 'do') }; };
  const white = x => x.real ? !set().realDark : !!set().white;
  /* settled first, because a new screen can ask before the browser has told us about it */
  const settle = () => { const x = exam(), on = want() && !(x && white(x)); if (on !== has()) root.classList.toggle('dk', on); return on; };
  L.dk = settle;
  /* are pictures of real pages dark just now? */
  L.pages = () => settle() && (exam() ? true : !set().white);

  /* pictures that need drawing again when the look changes: fn runs again as long as el is on the screen */
  let live = [], last = ''; L.live = (el, fn) => { live = live.filter(x => x.el.isConnected || x.el === el).concat({ el, fn, on: 0 }); };
  L.sync = function () {
    const on = settle();
    const m = $('meta[name=theme-color]'); if (m) m.content = on ? '#1B2F3A' : '#D3EAF0';
    $$('[data-look]').forEach(b => { b.hidden = !want(); const d = L.pages(), t = d ? 'White page' : 'Dark page'; if (b.dataset.look !== t) { b.dataset.look = t; b.innerHTML = `${d ? SUN : MOON}<span>${t}</span>`; b.setAttribute('aria-label', d ? 'White page: show the normal white page' : 'Dark page: easier on your eyes at night'); } });
    const now = L.dk() + '|' + L.pages(); if (now !== last) { last = now; live = live.filter(v => v.el.isConnected); live.slice().forEach(v => v.fn()); }
  };
  const SUN = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7"/></svg>';
  const MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>';
  /* the one button that changes real pages between dark and white */
  L.btn = c => `<button type="button" class="${c} pgb" data-look="" hidden></button>`;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-look]'); if (!b) return; const x = exam(), s = set(); if (x && x.real) s.realDark = !s.realDark; else s.white = !s.white; G.snd('tick'); G.save(); L.sync(); });

  /* ---------------- settings ---------------- */
  L.pick = () => `<div class="setcol"><b>Colours</b><p>Dark is easier on your eyes at night. Auto matches your device.</p><div class="seg" role="group" aria-label="Colours">${['light', 'dark', 'auto'].map(v => `<button type="button" data-lk="${v}" class="${(set().look || 'auto') === v ? 'on' : ''}" aria-pressed="${(set().look || 'auto') === v}">${G.cap(v)}</button>`).join('')}</div></div>`;
  L.bind = () => $$('[data-lk]', app).forEach(b => b.onclick = () => { L.choose(b.dataset.lk); $$('[data-lk]', app).forEach(o => { o.classList.toggle('on', o === b); o.setAttribute('aria-pressed', o === b); }); });
  L.choose = v => { set().look = v; G.snd('tick'); G.save(); L.start(); };
  L.start = () => { const v = set().look || 'auto'; try { if (saved() !== v) localStorage.setItem(KEY, v); } catch (e) { /* it still works until the game is closed */ } L.sync(); };
  if (night) { if (night.addEventListener) night.addEventListener('change', L.sync); else night.addListener(L.sync); }
  new MutationObserver(L.sync).observe(app, { childList: true });
  addEventListener('storage', e => { if (e.key === KEY && G.S && e.newValue) { set().look = e.newValue; L.sync(); } });

  /* ---------------- a white page turned dark ----------------
     Dark becomes light and light becomes dark, but every colour stays the same colour. Photos are put back as they were, only calmer. */
  const BG = [27, 40, 47], FG = [227, 224, 213]; L.BG = BG;
  /* what is this picture? 'line': a logo, drawing or bar code, black on plain white, which can be turned dark like the page.
     'photo': must never be turned, or it would look like a negative. 'pale': a photo on a white background, so it needs calming more */
  const kind = (d, W, [x0, y0, x1, y1]) => {
    let n = 0, mid = 0, sum = 0; const sx = Math.max(1, (x1 - x0) / 60), sy = Math.max(1, (y1 - y0) / 60);
    for (let y = y0; y < y1; y += sy) for (let x = x0; x < x1; x += sx) { const i = ((y | 0) * W + (x | 0)) * 4, v = (d[i] + d[i + 1] + d[i + 2]) / 3; n++; sum += v; if (v >= 40 && v <= 236) mid++; }
    mid /= n; sum /= n; return (sum > 165 && mid < .3) || (sum > 60 && mid < .1) ? 'line' : sum > 165 ? 'pale' : 'photo';
  };
  L.kind = kind;
  /* photos kept from the papers are looked at as they load */
  document.addEventListener('load', e => { const i = e.target; if (i.tagName !== 'IMG' || !i.classList.contains('pho')) return; try { const c = document.createElement('canvas'), W = c.width = Math.min(160, i.naturalWidth), H = c.height = Math.max(1, Math.round(W * i.naturalHeight / i.naturalWidth)), g = c.getContext('2d'); g.drawImage(i, 0, 0, W, H); i.classList.remove('line', 'pale'); const k = kind(g.getImageData(0, 0, W, H).data, W, [0, 0, W, H]); if (k !== 'photo') i.classList.add(k); } catch (x) { /* it still shows */ } }, true);
  L.turn = function (c, boxes, scale) {
    const g = c.getContext('2d'), W = c.width, H = c.height, I = g.getImageData(0, 0, W, H), d = I.data, keep = [];
    (boxes || []).forEach(b => { const q = [Math.max(0, Math.round(b[0])), Math.max(0, Math.round(b[1])), Math.min(W, Math.round(b[2])), Math.min(H, Math.round(b[3]))], w = q[2] - q[0], h = q[3] - q[1]; if (Math.min(w, h) < 36 * scale) return; const t = kind(d, W, q); if (t !== 'line') keep.push([q, g.getImageData(q[0], q[1], w, h), t]); });
    const lim = v => v < 0 ? 0 : v > 222 ? 255 : v * 1.149, k = [0, 1, 2].map(j => (FG[j] - BG[j]) / 255); /* printed black is really dark grey, so it is lifted a little */
    for (let i = 0; i < d.length; i += 4) { const r = d[i], a = d[i + 1], b = d[i + 2]; if (r === 255 && a === 255 && b === 255) { d[i] = BG[0]; d[i + 1] = BG[1]; d[i + 2] = BG[2]; continue; } const t = 255 - .6 * r - 1.18 * a - .22 * b; d[i] = BG[0] + lim(r + t) * k[0]; d[i + 1] = BG[1] + lim(a + t) * k[1]; d[i + 2] = BG[2] + lim(b + t) * k[2]; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(I, 0, 0);
    keep.forEach(([q, p, t]) => { g.putImageData(p, q[0], q[1]); g.fillStyle = `rgba(12,20,25,${t === 'pale' ? .38 : .2})`; g.fillRect(q[0], q[1], q[2] - q[0], q[3] - q[1]); }); c.photos = keep.length; return c;
  };
})();
