/* Writing with an Apple Pencil (or a mouse, or a finger if you turn that on).
   Every stroke is saved on this device straight away, in its own store. It is never in the save code, and it never leaves the device.
   Pencil writes. Fingers move and zoom the page. A palm does nothing. */
(function () {
  const G = window.G, { h, $, $$ } = G, I = G.ink = {}, app = document.getElementById('app');
  const DB = 'geoquest-ink', mem = new Map(); let dbp = null;

  /* ---------------- saving: one small record for each stroke ---------------- */
  const open = () => dbp || (dbp = new Promise(res => { try { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore('s', { keyPath: 'k' }); r.onsuccess = () => res(r.result); r.onerror = r.onblocked = () => res(null); } catch (e) { res(null); } }));
  const tx = (mode, fn) => open().then(db => { if (!db) throw new Error('no store'); return new Promise((res, rej) => { let t; try { t = db.transaction('s', mode, { durability: 'strict' }); } catch (e) { t = db.transaction('s', mode); } const q = fn(t.objectStore('s')); t.oncomplete = () => res(q && q.result); t.onerror = t.onabort = () => rej(t.error); }); });
  let told = false; const lost = () => { if (!told) { told = true; G.toast('Your writing can’t be saved here. This browser is blocking it, or the device is full.'); } };
  const span = d => IDBKeyRange.bound(d + '|', d + '|\uffff');
  /* if the game is closed in the same moment the pen lifts, the last stroke is still safe: it waits here until it’s stored */
  const LS = 'geoquest-ink|', note = (k, v) => { try { v ? localStorage.setItem(LS + k, JSON.stringify([v.t, v.c, Array.from(v.v)])) : localStorage.removeItem(LS + k); } catch (e) { /* fine without */ } };
  const rescue = d => { const L = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(LS + d + '|')) L.push(k); } } catch (e) { return Promise.resolve(); } return Promise.all(L.map(k => { try { const [t, c, v] = JSON.parse(localStorage.getItem(k)), [p, id] = k.slice((LS + d + '|').length).split('|'); return I.put(d, p, { id, t, c, v }); } catch (e) { return 0; } })); };
  I.put = (d, p, s) => { const k = `${d}|${p}|${s.id}`, v = { k, id: s.id, t: s.t, c: s.c, v: Float32Array.from(s.v) }; mem.set(k, v); note(k, v); return tx('readwrite', o => o.put(v)).then(() => note(k), lost); };
  I.del = (d, p, L) => { L.forEach(s => { mem.delete(`${d}|${p}|${s.id}`); note(`${d}|${p}|${s.id}`); }); return tx('readwrite', o => { L.forEach(s => o.delete(`${d}|${p}|${s.id}`)); }).catch(lost); };
  /* one paper, with all its working out */
  I.wipe = d => { Array.from(mem.keys()).filter(k => k.startsWith(d)).forEach(k => mem.delete(k)); return tx('readwrite', o => o.delete(IDBKeyRange.bound(d, d + '\uffff'))).catch(() => 0); };
  /* everything written on one paper, sorted into pages */
  I.load = async d => { let L = null; await rescue(d); try { L = await tx('readonly', o => o.getAll(span(d))); } catch (e) { L = Array.from(mem.keys()).filter(k => k.startsWith(d + '|')).sort().map(k => mem.get(k)); } const out = {}; L.forEach(r => { const p = r.k.split('|')[1]; (out[p] = out[p] || []).push({ id: r.id, t: r.t, c: r.c, v: Array.from(r.v) }); }); return out; };
  let last = 0; const newId = () => { last = Math.max(last + 1, Date.now() * 100); return String(last).padStart(16, '0'); };

  /* ---------------- drawing a stroke. v is x, y, pressure, x, y, pressure… in page units ---------------- */
  const INK = { k: '#111111', b: '#1546C4', r: '#C61F2A', h: '#FFEB6B' }, HW = 15;
  const wide = p => .75 + 1.75 * p;
  function piece(g, v, i) { /* the bit of line that ends half way to point i */
    const a = i * 3, x = (v[a - 3] + v[a]) / 2, y = (v[a - 2] + v[a + 1]) / 2; g.lineWidth = wide(v[a - 1]); g.beginPath();
    if (i === 1) { g.moveTo(v[0], v[1]); g.lineTo(x, y); } else { g.moveTo((v[a - 6] + v[a - 3]) / 2, (v[a - 5] + v[a - 2]) / 2); g.quadraticCurveTo(v[a - 3], v[a - 2], x, y); } g.stroke();
  }
  function tail(g, v) { const n = v.length / 3, a = (n - 1) * 3; g.lineWidth = wide(v[a + 2]); g.beginPath(); if (n === 1) { g.arc(v[0], v[1], wide(v[2]) * .62, 0, 7); g.fill(); return; } g.moveTo((v[a - 3] + v[a]) / 2, (v[a - 2] + v[a + 1]) / 2); g.lineTo(v[a], v[a + 1]); g.stroke(); }
  function band(g, v) { g.lineWidth = HW; g.beginPath(); g.moveTo(v[0], v[1]); if (v.length < 6) g.lineTo(v[0] + .1, v[1]); for (let a = 3; a < v.length; a += 3) g.quadraticCurveTo(v[a - 3], v[a - 2], (v[a - 3] + v[a]) / 2, (v[a - 2] + v[a + 1]) / 2); g.lineTo(v[v.length - 3], v[v.length - 2]); g.stroke(); }
  /* every line is saved in its own ink. On a dark page it is only shown lighter, and the highlighter goes behind the words instead of over them */
  let onWhite = false; const DARK = { '#111111': '#ECE7DA', '#1546C4': '#8FB6FF', '#C61F2A': '#FF8F8A', '#FFEB6B': '#6E5A00' }, dark = () => G.look.dk() && !onWhite, tone = c => dark() ? DARK[c] || c : c;
  const dress = (g, s) => { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = tone(s.c); };
  function stroke(g, s) { dress(g, s); if (s.t === 'h') return band(g, s.v); for (let i = 1; i < s.v.length / 3; i++) piece(g, s.v, i); tail(g, s.v); }
  I.squares = (g, w, hh) => { g.strokeStyle = G.look.dk() ? '#33495A' : '#C9D8E6'; g.lineWidth = .6; g.beginPath(); for (let x = 0; x <= w; x += CELL) { g.moveTo(x, 0); g.lineTo(x, hh); } for (let y = 0; y <= hh; y += CELL) { g.moveTo(0, y); g.lineTo(w, y); } g.stroke(); };
  const CELL = 17;
  /* put saved strokes on top of a picture of the page. box: the part of the page in the picture */
  I.over = (c, L, scale, box, white) => { onWhite = !!white; const g = c.getContext('2d'); g.setTransform(scale, 0, 0, scale, -box[0] * scale, -box[1] * scale); L.filter(s => s.t === 'h').forEach(s => { g.globalCompositeOperation = dark() ? 'lighten' : 'multiply'; stroke(g, s); }); g.globalCompositeOperation = 'source-over'; L.filter(s => s.t !== 'h').forEach(s => stroke(g, s)); onWhite = false; g.setTransform(1, 0, 0, 1, 0, 0); return c; };
  I.bounds = L => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; L.forEach(s => { for (let i = 0; i < s.v.length; i += 3) { a = Math.min(a, s.v[i]); c = Math.max(c, s.v[i]); b = Math.min(b, s.v[i + 1]); d = Math.max(d, s.v[i + 1]); } }); return [a, b, c, d]; };

  /* ---------------- the pens ---------------- */
  const pref = () => G.S.ink = G.S.ink || { t: 'k' }, dev = { get pen() { try { return localStorage.getItem('geoquest-pen') === '1'; } catch (e) { return !!this.p; } }, set pen(v) { this.p = v; try { localStorage.setItem('geoquest-pen', v ? '1' : '0'); } catch (e) { /* fine without */ } } };
  let finger = false; /* writing with a finger is off until you turn it on */
  const touchy = () => matchMedia('(any-pointer:coarse)').matches || navigator.maxTouchPoints > 0;
  const pen = c => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19l1.2-4.6L16.5 4.1a1.6 1.6 0 0 1 2.3 0l1.1 1.1a1.6 1.6 0 0 1 0 2.3L9.6 17.8z" fill="var(--pb)" stroke="var(--pl)" stroke-width="1.7"/><path d="M5 19l1.2-4.6 3.4 3.4z" fill="var(--i-${c})" stroke="var(--i-${c})" stroke-width="1.7"/></svg>`;
  const PIC = { k: pen('k'), b: pen('b'), r: pen('r'), h: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20h18" stroke="var(--i-h)" stroke-width="6"/><path d="M8 15l-1-4 8-8 5 5-8 8z" fill="var(--pb)" stroke="var(--pl)" stroke-width="1.7"/></svg>`, e: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 19.5L3.6 14.6a1.6 1.6 0 0 1 0-2.3l8.7-8.7a1.6 1.6 0 0 1 2.3 0l5.8 5.8a1.6 1.6 0 0 1 0 2.3l-7.8 7.8z" fill="var(--pb)" stroke="var(--pl)" stroke-width="1.7"/><path d="M8 8l8 8M8.5 19.5H21" stroke="var(--pl)" stroke-width="1.7"/></svg>', u: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5L4 10l5 5M4 10h10a5.5 5.5 0 0 1 0 11h-3" fill="none" stroke="var(--pl)" stroke-width="2"/></svg>', y: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l5 5-5 5M20 10H10a5.5 5.5 0 0 0 0 11h3" fill="none" stroke="var(--pl)" stroke-width="2"/></svg>', f: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 21c-2-2-4-5-4.500-7 1-1 2.500 0 3.500 1.500V5a1.800 1.800 0 0 1 3.600 0v6l5 1.200c1.400.4 2 1.300 1.800 2.800L17.500 21z" fill="var(--pb)" stroke="var(--pl)" stroke-width="1.7"/></svg>' };
  const NAME = { k: 'Black', b: 'Blue', r: 'Red', h: 'Highlight', e: 'Eraser', u: 'Undo', y: 'Redo', f: 'Finger' };

  /* ---------------- a stack of pages you can write on ----------------
     o: doc (where it is saved), pages [{ n, w, h, draw(scale) or sq }], at { n, y, z }, edit(n), move(place) */
  I.view = function (host, bar, o) {
    const dpr = Math.min(3, window.devicePixelRatio || 1), GAP = 14, M = 8;
    const wrap = h('<div class="inkw"></div>'), live = document.createElement('canvas'), lg = live.getContext('2d', { desynchronized: true }); live.className = 'inklive'; host.classList.add('inkh'); host.append(wrap, live);
    const PG = o.pages.map(p => ({ p, L: [], el: null, res: 0, pic: 0 })); let W = 0, H = 0, b = 1, x = 0, y = 0, z = 1, rect = null, dead = false, ready = false;
    const hist = [], redo = [], V = { pages: PG };

    /* where things are */
    const size = () => { rect = host.getBoundingClientRect(); const w = host.clientWidth, hh = host.clientHeight; live.width = w * dpr; live.height = hh * dpr; live.style.width = w + 'px'; live.style.height = hh + 'px'; b = Math.min(w - M * 2, o.max || 1000) / PG[0].p.w; W = PG[0].p.w * b; H = 0; PG.forEach(q => { q.t = H; q.hh = q.p.h * b; H += q.hh + GAP; }); H -= GAP; };
    const clamp = () => { const w = host.clientWidth, hh = host.clientHeight; z = Math.max(1, Math.min(4, z)); x = W * z + M * 2 <= w ? (w - W * z) / 2 : Math.min(M, Math.max(w - W * z - M, x)); y = Math.min(M, Math.max(Math.min(M, hh - H * z - M), y)); };
    const put = () => { wrap.style.transform = `translate3d(${x}px,${y}px,0) scale(${z})`; };
    let settle = null;
    const paint = quick => { clamp(); put(); show(); clearTimeout(settle); if (!quick) settle = setTimeout(() => { sharpen(); if (o.move) o.move(V.place()); }, 140); };
    V.place = () => { const c = (host.clientHeight * .3 - y) / z, i = Math.max(0, PG.findIndex(q => c < q.t + q.hh + GAP)), q = PG[i]; return { n: q.p.n, i, y: Math.round((-y / z - q.t) / b), z: +z.toFixed(2) }; };
    V.seen = () => PG.filter(q => (q.t + q.hh) * z + y > 0 && q.t * z + y < host.clientHeight).map(q => [q.p.n, (-y / z - q.t) / b, ((host.clientHeight - y) / z - q.t) / b]);
    V.go = (n, py, zz) => { const q = PG.find(k => k.p.n === n) || PG[0]; stop(); if (zz) z = zz; if (z > 1) x = -30 * b * z; y = -(q.t + (py || 0) * b) * z; paint(); };

    /* only the pages near the screen are kept drawn, so it stays fast */
    function show() { const top = -y / z, bot = top + host.clientHeight / z, more = host.clientHeight * .6; PG.forEach(q => { const on = q.t + q.hh > top - more && q.t < bot + more; if (on && !q.el) mount(q); else if (!on && q.el && (q.t + q.hh < top - more * 2 || q.t > bot + more * 2)) { $$('canvas', q.el).forEach(c => { c.width = c.height = 0; }); q.el.remove(); q.el = null; q.res = q.pic = 0; } }); }
    function mount(q) { q.el = h(`<div class="inkp ${q.p.sq ? 'sq' : ''}" style="top:${q.t}px;width:${W}px;height:${q.hh}px;${q.p.sq ? `--c:${CELL * b}px` : ''}">${q.p.sq ? '' : '<span>Opening the page…</span>'}<canvas class="hl"></canvas><canvas class="pn"></canvas></div>`); wrap.appendChild(q.el); ink(q); picture(q); }
    const want = () => Math.min(dpr * z, Math.sqrt(9e6 / (W * PG[0].hh)));
    function ink(q) { const r = q.res = want(), c = $('.pn', q.el), hl = $('.hl', q.el), some = q.L.some(s => s.t === 'h'); c.width = Math.round(W * r); c.height = Math.round(q.hh * r); hl.width = some ? c.width : 0; hl.height = some ? c.height : 0; const g = c.getContext('2d'), k = some && hl.getContext('2d'); [g, k].forEach(t => t && t.setTransform(b * r, 0, 0, b * r, 0, 0)); q.L.forEach(s => stroke(s.t === 'h' ? k : g, s)); }
    async function picture(q) { if (q.p.sq) return; const s = Math.min(4, b * dpr * Math.min(z, 2)); if (q.pic && s < q.pic * 1.3) return; const was = q.pic; q.pic = s; try { const c = await q.p.draw(s); if (dead || !q.el || q.pic !== s) { c.width = c.height = 0; return; } c.className = 'pg'; const old = $('.pg', q.el), t = $('span', q.el); if (old) { old.replaceWith(c); old.width = old.height = 0; } else q.el.prepend(c); if (t) t.remove(); } catch (e) { q.pic = was; const t = q.el && $('span', q.el); if (t) t.textContent = 'This page didn’t open. Close the game and open it again. Your writing is saved.'; } }
    /* light or dark changed: draw the same writing on the other kind of page */
    G.look.live(host, () => { if (!dead) { end(); PG.forEach(q => { if (q.el) { ink(q); q.pic = 0; picture(q); } }); } });
    const sharpen = () => { if (dead) return; PG.forEach(q => { if (!q.el) return; const r = want(); if (r > q.res * 1.2 || r < q.res * .6) ink(q); picture(q); }); };

    /* writing */
    let cur = null, penAt = 0; const at = (cx, cy) => { const px = (cx - rect.left - x) / z, py = (cy - rect.top - y) / z; return [px, py]; };
    const pageAt = py => PG.find(q => py >= q.t - GAP / 2 && py < q.t + q.hh + GAP / 2) || (py < 0 ? PG[0] : PG[PG.length - 1]);
    const wipe = () => { lg.setTransform(1, 0, 0, 1, 0, 0); lg.clearRect(0, 0, live.width, live.height); };
    const aim = q => { const s = dpr * z * b; lg.setTransform(s, 0, 0, s, dpr * x, dpr * (y + q.t * z)); };
    function start(e) { stop(); rect = host.getBoundingClientRect(); const t = pref().t, [, py] = at(e.clientX, e.clientY), q = pageAt(py); cur = { id: e.pointerId, t, q, gone: [], s: { id: newId(), t: t === 'h' ? 'h' : 'p', c: INK[t], v: [] }, lx: 0, ly: 0, pr: 0 }; live.classList.toggle('hl', t === 'h'); live.style.transition = ''; wipe(); if (t !== 'e') { aim(q); dress(lg, cur.s); } add(e); }
    function add(e) {
      const { q, s, t } = cur, [cx, cy] = at(e.clientX, e.clientY), px = Math.max(0, Math.min(q.p.w, cx / b)), py = Math.max(0, Math.min(q.p.h, (cy - q.t) / b));
      if (t === 'e') { rub(q, cur.lx === 0 && cur.ly === 0 ? px : cur.lx, cur.ly || py, px, py); cur.lx = px; cur.ly = py; wipe(); aim(q); lg.strokeStyle = G.look.dk() ? '#C9D3D3' : '#555'; lg.lineWidth = 1 / z; lg.beginPath(); lg.arc(px, py, 8 / z, 0, 7); lg.stroke(); return; }
      const n = s.v.length, raw = e.pointerType === 'mouse' || !e.pressure ? .5 : e.pressure; cur.pr = n ? cur.pr * .55 + raw * .45 : raw; if (n && Math.hypot(px - s.v[n - 3], py - s.v[n - 2]) * b * z < .6) return; s.v.push(+px.toFixed(2), +py.toFixed(2), +cur.pr.toFixed(3));
      if (t === 'h') { wipe(); aim(q); band(lg, s.v); } else if (n) piece(lg, s.v, n / 3);
    }
    /* the eraser takes away any line it touches */
    function rub(q, x0, y0, x1, y1) { const R = 8 / z, hit = s => { const r = R + (s.t === 'h' ? HW / 2 : 1), v = s.v; if (s.bb === undefined) s.bb = I.bounds([s]); if (Math.max(x0, x1) < s.bb[0] - r || Math.min(x0, x1) > s.bb[2] + r || Math.max(y0, y1) < s.bb[1] - r || Math.min(y0, y1) > s.bb[3] + r) return false; const near = (ax, ay, bx, by, cx, cy) => { const dx = bx - ax, dy = by - ay, k = Math.max(0, Math.min(1, ((cx - ax) * dx + (cy - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(ax + dx * k - cx, ay + dy * k - cy); }; const m = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / R)); for (let k = 0; k <= m; k++) { const cx = x0 + (x1 - x0) * k / m, cy = y0 + (y1 - y0) * k / m; if (v.length < 6 && Math.hypot(v[0] - cx, v[1] - cy) < r) return true; for (let a = 3; a < v.length; a += 3) if (near(v[a - 3], v[a - 2], v[a], v[a + 1], cx, cy) < r) return true; } return false; }; const G1 = q.L.filter(hit); if (G1.length) { q.L = q.L.filter(s => !G1.includes(s)); cur.gone.push(...G1); I.del(o.doc, q.p.n, G1); if (q.el) ink(q); } }
    function end(drop) {
      if (!cur) return; const { q, s, t, gone } = cur; cur = null;
      if (t === 'e') { wipe(); if (gone.length) { log({ q, del: gone, add: [] }); done(q); } return; }
      if (drop || !s.v.length) { wipe(); return; }
      q.L.push(s); if (q.el) { const r = q.res, hl = $('.hl', q.el); if (s.t === 'h' && !hl.width) ink(q); else { const g = (s.t === 'h' ? hl : $('.pn', q.el)).getContext('2d'); g.setTransform(b * r, 0, 0, b * r, 0, 0); stroke(g, s); } } wipe();
      I.put(o.doc, q.p.n, s); log({ q, del: [], add: [s] }); done(q);
    }
    const log = op => { hist.push(op); if (hist.length > 200) hist.shift(); redo.length = 0; keys(); }, done = q => { if (o.edit) o.edit(q.p.n); };
    const swap = (op, out, inn) => { op.q.L = op.q.L.filter(s => !out.includes(s)).concat(inn).sort((m, n) => m.id < n.id ? -1 : 1); if (out.length) I.del(o.doc, op.q.p.n, out); inn.forEach(s => I.put(o.doc, op.q.p.n, s)); if (op.q.el) ink(op.q); else V.go(op.q.p.n, 0); done(op.q); };
    V.undo = () => { const op = hist.pop(); if (op) { swap(op, op.add, op.del); redo.push(op); keys(); } }; V.redo = () => { const op = redo.pop(); if (op) { swap(op, op.del, op.add); hist.push(op); keys(); } };

    /* fingers. A palm is a big touch, or any touch while the Pencil is writing */
    const T = new Map(); let g0 = null, mv = [], glide = null;
    const stop = () => { cancelAnimationFrame(glide); glide = null; };
    const mid = () => { const A = Array.from(T.values()), n = A.length, cx = A.reduce((s, t) => s + t.x, 0) / n, cy = A.reduce((s, t) => s + t.y, 0) / n; return { cx, cy, d: n > 1 ? Math.hypot(A[0].x - A[1].x, A[0].y - A[1].y) : 0 }; };
    const grip = () => { g0 = T.size ? Object.assign(mid(), { x, y, z }) : null; }, palm = e => Math.max(e.width || 0, e.height || 0) > 70;
    const calmPalm = () => { if (T.size) { const t = Array.from(T.values())[0]; if (performance.now() - t.at < 700) { ({ x, y, z } = t.was); paint(); } T.clear(); g0 = null; } };
    const down = e => {
      if (!ready) return; e.preventDefault(); const pn = e.pointerType === 'pen', touch = e.pointerType === 'touch'; if (!touch && !pn && e.button) return;
      if (pn && e.button === 2) return; try { host.setPointerCapture(e.pointerId); } catch (x1) { /* it already ended */ }
      if (pn) { calmPalm(); penAt = performance.now(); if (!dev.pen) { dev.pen = true; finger = false; keys(); } if (cur) end(); return start(e); }
      if (!touch) { if (!cur) start(e); return; }
      if (palm(e) || (cur && cur.pen) || (dev.pen && performance.now() - penAt < 500)) return;
      if (finger && !T.size && !cur) { start(e); cur.touch = 1; cur.at = performance.now(); T.set(e.pointerId, { x: e.clientX, y: e.clientY, at: performance.now(), was: { x, y, z } }); return; }
      if (cur && !cur.touch) return; if (cur) end(performance.now() - cur.at < 350);
      stop(); T.set(e.pointerId, { x: e.clientX, y: e.clientY, ox: e.clientX, oy: e.clientY, at: performance.now(), was: { x, y, z } }); mv = []; grip();
    };
    const move = e => {
      if (cur && e.pointerId === cur.id) { e.preventDefault(); if (e.pointerType === 'pen') penAt = performance.now(); const L = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (L.length ? L : [e]).forEach(add); const f = T.get(e.pointerId); if (f) { f.x = e.clientX; f.y = e.clientY; } return; }
      const t = T.get(e.pointerId); if (!t) return; if (palm(e)) { T.delete(e.pointerId); ({ x, y, z } = t.was); paint(); grip(); return; }
      t.x = e.clientX; t.y = e.clientY; if (!g0) return;
      if (!t.go) { /* a hand resting on the page wobbles a little: that must not move it */ if (Math.hypot(t.x - t.ox, t.y - t.oy) < 8) return; t.go = 1; grip(); return; }
      const m = mid(), nz = g0.d && m.d ? Math.max(1, Math.min(4, g0.z * m.d / g0.d)) : g0.z, r = rect || host.getBoundingClientRect(), fx = g0.cx - r.left, fy = g0.cy - r.top;
      z = nz; x = m.cx - r.left - (fx - g0.x) * nz / g0.z; y = m.cy - r.top - (fy - g0.y) * nz / g0.z; paint(1); mv.push([performance.now(), m.cx, m.cy]); if (mv.length > 6) mv.shift();
    };
    const up = e => {
      if (cur && e.pointerId === cur.id) { if (e.pointerType === 'pen') penAt = performance.now(); T.delete(e.pointerId); end(); return; }
      if (!T.delete(e.pointerId)) return; const A = mv[0], B = mv[mv.length - 1]; if (T.size) { mv = []; return grip(); } g0 = null; if (!A || B[0] === A[0] || performance.now() - B[0] > 60) return paint();
      let vx = (B[1] - A[1]) / (B[0] - A[0]), vy = (B[2] - A[2]) / (B[0] - A[0]), t0 = performance.now(); const go = t => { const d = Math.min(40, t - t0); t0 = t; x += vx * d; y += vy * d; const k = Math.pow(.9965, d); vx *= k; vy *= k; const y1 = y; paint(1); if (Math.hypot(vx, vy) < .02 || (y1 !== y && Math.abs(vx) < .05)) { glide = null; return paint(); } glide = requestAnimationFrame(go); }; glide = requestAnimationFrame(go);
    };
    const wheel = e => { e.preventDefault(); stop(); if (cur) return; if (e.ctrlKey) { const r = host.getBoundingClientRect(), k = Math.exp(-e.deltaY * .01), nz = Math.max(1, Math.min(4, z * k)), fx = e.clientX - r.left, fy = e.clientY - r.top; x = fx - (fx - x) * nz / z; y = fy - (fy - y) * nz / z; z = nz; } else { const u = e.deltaMode ? 32 : 1; x -= e.deltaX * u; y -= e.deltaY * u; } paint(); };
    /* the browser must not scroll, zoom, select words, turn writing into typing, or go back a page */
    const no = e => { if (e.cancelable) e.preventDefault(); }, hard = { passive: false }; ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'gesturechange', 'gestureend', 'selectstart', 'contextmenu', 'dragstart', 'dblclick'].forEach(k => host.addEventListener(k, no, hard));
    host.addEventListener('pointerdown', down); host.addEventListener('pointermove', move); host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up); host.addEventListener('wheel', wheel, hard);
    const key = e => { if (!host.isConnected) return; const c = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z'; if (/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || '')) return; if (c) { e.preventDefault(); e.shiftKey ? V.redo() : V.undo(); } else if (e.target === host && /^(Arrow(Up|Down)|Page(Up|Down)| )$/.test(e.key)) { e.preventDefault(); y += (/Up/.test(e.key) ? 1 : -1) * (/Arrow/.test(e.key) ? 80 : host.clientHeight * .85); paint(); } }; document.addEventListener('keydown', key); host.tabIndex = 0; host.setAttribute('role', 'application'); host.setAttribute('aria-label', o.label || 'Pages to write on');

    /* the bar */
    const btn = k => `<button type="button" class="ib2" data-k="${k}">${PIC[k]}<span>${NAME[k]}</span></button>`;
    bar.classList.add('inkbar'); bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Pens');
    const keys = () => { bar.innerHTML = 'kbrhe'.split('').map(btn).join('') + '<i></i>' + btn('u') + btn('y') + (touchy() && !dev.pen ? btn('f') : ''); $$('[data-k]', bar).forEach(e => { const k = e.dataset.k; if ('kbrhe'.includes(k)) e.setAttribute('aria-pressed', pref().t === k); if (k === 'u') e.disabled = !hist.length; if (k === 'y') e.disabled = !redo.length; if (k === 'f') e.setAttribute('aria-pressed', finger); e.onclick = () => { if (k === 'u') return V.undo(); if (k === 'y') return V.redo(); if (k === 'f') { finger = !finger; G.toast(finger ? 'One finger writes. Two fingers move the page.' : 'Fingers move the page. The Pencil writes.'); } else { pref().t = k; G.save(); } keys(); }; }); };
    keys();

    const ro = new ResizeObserver(() => { if (dead || !host.clientWidth || (host.clientWidth * dpr === live.width && host.clientHeight * dpr === live.height)) return; const at0 = ready ? V.place() : null; PG.forEach(q => { if (q.el) { q.el.remove(); q.el = null; q.res = q.pic = 0; } }); size(); if (at0) V.go(at0.n, at0.y); }); ro.observe(host);
    V.close = () => { if (dead) return; if (cur) end(); dead = true; stop(); clearTimeout(settle); ro.disconnect(); document.removeEventListener('keydown', key); $$('canvas', host).forEach(c => { c.width = c.height = 0; }); };
    size(); V.ready = I.load(o.doc).then(S => { if (dead) return; PG.forEach(q => { q.L = S[q.p.n] || []; }); ready = true; const a = o.at || {}; if (a.n) V.go(a.n, a.y, a.z); else paint(); });
    return V;
  };

  /* swiping in from the edge, or a trackpad swipe, must not leave the page while you write */
  const edge = e => { if (!e.cancelable) return; const t = (e.touches || [])[0]; if (t && (t.clientX < 24 || t.clientX > innerWidth - 24) && !(e.target.closest && e.target.closest('button'))) e.preventDefault(); };
  let guard = 0; I.guard = on => { document[on ? 'addEventListener' : 'removeEventListener']('touchstart', edge, { passive: false }); if (on && !guard) { guard = 1; try { history.pushState({ ink: 1 }, ''); } catch (e) { /* not allowed here */ } } guard = on ? 1 : 0; }; addEventListener('popstate', () => { if (guard) try { history.pushState({ ink: 1 }, ''); } catch (e) { /* not allowed here */ } });

  /* ---------------- "Working out": squared paper beside a question ---------------- */
  let pad = null; const shape = () => { const w = innerWidth, hh = innerHeight; return w >= 900 && hh >= 521 ? 'side' : w >= 700 && hh >= 900 ? 'low' : 'full'; };
  I.shut = () => { if (!pad) return; const p = pad; pad = null; p.v.close(); p.mo.disconnect(); p.el.remove(); document.body.classList.remove('wkside', 'wklow', 'wkfull'); dispatchEvent(new Event('resize')); if (p.by && p.by.isConnected) p.by.focus({ preventScroll: true }); if (!p.held) I.guard(false); };
  I.sheet = { n: 'w', w: 595, h: 1190, sq: true };
  /* doc: where it is saved. words: the question, as HTML, for screens where the paper covers it */
  I.pad = function (doc, words) {
    if (pad) { const same = pad.doc === doc; I.shut(); if (same) return; } const k = shape(), el = h(`<div class="wkp ${k}" role="dialog" aria-label="Working out"><div class="wkh"><b>Working out</b><button type="button" class="xb sm" data-a="shut">Close working out</button></div>${k === 'full' ? `<div class="wkq">${words}</div>` : ''}<div class="wkb"></div><div class="wks"></div></div>`), by = document.activeElement, held = !!guard;
    document.body.appendChild(el); document.body.classList.add('wk' + k); $('[data-a=shut]', el).onclick = I.shut; I.guard(true);
    const v = I.view($('.wks', el), $('.wkb', el), { doc, pages: [I.sheet], max: 760, label: 'Squared paper for working out' }), mo = new MutationObserver(I.shut); mo.observe(app, { childList: true }); pad = { v, el, doc, mo, by, held }; dispatchEvent(new Event('resize')); return v;
  };
  addEventListener('resize', () => { if (pad && !pad.el.classList.contains(shape())) { const { doc, el } = pad, w = ($('.wkq', el) || {}).innerHTML || ''; if (shape() !== 'full' || w) { I.shut(); I.pad(doc, w); } } });
  /* a picture of the working, for when you mark it. Nothing if you wrote nothing */
  I.shot = async doc => { const L = (await I.load(doc)).w; if (!L || !L.length) return null; const B = I.bounds(L), box = [Math.max(0, B[0] - 14), Math.max(0, B[1] - 14), Math.min(595, B[2] + 14), Math.min(1190, B[3] + 14)], c = document.createElement('canvas'); c.width = (box[2] - box[0]) * 2; c.height = (box[3] - box[1]) * 2; const g = c.getContext('2d'); g.fillStyle = G.look.dk() ? `rgb(${G.look.BG})` : '#fff'; g.fillRect(0, 0, c.width, c.height); g.setTransform(2, 0, 0, 2, -box[0] * 2, -box[1] * 2); I.squares(g, 595, 1190); g.setTransform(1, 0, 0, 1, 0, 0); return I.over(c, L, 2, box); };
})();
