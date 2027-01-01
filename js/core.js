/* Core: saving, words, labelled numbers, drag and drop. */
(function () {
  const G = (window.G = window.G || {});
  G.words = {}; G.skills = {}; G.W = {};

  /* ---------------- saving ----------------
     Rule: an update must never delete progress. Old saves are always poured onto the newest shape,
     unknown bits are kept, and a second copy is written in case the first is damaged. */
  /* BizQuest lives at the same web address. Every saved thing here starts with "geoquest", so the two can never mix: never change these */
  const KEY = 'geoquest', BAK = KEY + '-copy';
  const fresh = () => ({
    v: 1, started: false, name: '', done: {}, cur: null, skills: {}, facts: {}, draw: {}, which: {}, cards: {},
    /* which topics are in the next mock. Filled from content/topics.js the first time, then it is up to the player */
    mock: {}, plan: { day: 0, list: [] },
    set: { sound: false, calm: false, big: false, look: 'auto' },
    exam: {}, prac: { log: {}, src: 'all', n: 0, cur: null }, past: {}
  });
  const pour = (base, old) => { Object.keys(old || {}).forEach(k => { if (old[k] && typeof old[k] === 'object' && !Array.isArray(old[k]) && base[k] && typeof base[k] === 'object') pour(base[k], old[k]); else if (old[k] !== undefined) base[k] = old[k]; }); return base; };
  const readKey = k => { try { const t = localStorage.getItem(k); return t ? JSON.parse(t) : null; } catch (e) { return null; } };
  G.canStore = true;
  G.load = () => { const old = readKey(KEY) || readKey(BAK); G.S = pour(fresh(), old || {}); newOn(); };
  /* a topic the save has not met yet starts as content/topics.js says. A choice already made is kept */
  const newOn = () => (G.TOPICS || []).forEach(t => { if (G.S.mock[t.id] === undefined) G.S.mock[t.id] = !!t.mock; });
  G.save = () => {
    try { const t = JSON.stringify(G.S); localStorage.setItem(KEY, t); localStorage.setItem(BAK, t); G.canStore = true; }
    catch (e) { G.canStore = false; }
  };
  const sumOf = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h.toString(36); };
  /* what old screens looked like, and my answers about my own fieldwork, stay on this device */
  const noPic = (k, v) => k === 'hh' || k === 'own' ? undefined : v;
  G.exportCode = () => { const j = unescape(encodeURIComponent(JSON.stringify(G.S, noPic))); const b = btoa(j); return 'GEO1-' + sumOf(b) + '-' + b; };
  G.importCode = code => {
    /* spaces, quotes or other words copied with it do not matter */
    const m = String(code).replace(/[^A-Za-z0-9+/=-]+/g, '').match(/GEO1-([a-z0-9]+)-([A-Za-z0-9+/]+=*)/);
    if (!m || sumOf(m[2]) !== m[1]) return false;
    try { const o = JSON.parse(decodeURIComponent(escape(atob(m[2]))), noPic); G.S = pour(fresh(), o); newOn(); G.save(); return true; } catch (e) { return false; }
  };
  G.wipe = () => { const l = G.S.set.look; G.S = fresh(); G.S.set.look = l; newOn(); G.save(); };
  G.day = () => { const d = new Date(Date.now() + (G.dayShift || 0) * 864e5); return Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5); };

  /* ---------------- small helpers ---------------- */
  G.h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  G.$ = (s, r) => (r || document).querySelector(s);
  G.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  G.esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  G.calm = () => G.S.set.calm || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  G.wait = (ms) => new Promise(r => setTimeout(r, G.calm() ? Math.min(ms, 60) : ms));
  G.cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  G.ICON = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M3 11.5 12 4l9 7.5M6 10v10h12V10"/></svg>',
    on: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M4 9.5v5h4l5 4v-13l-5 4zM17 9q2 3 0 6M19.6 6.5q4 5.5 0 11"/></svg>',
    off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M4 9.5v5h4l5 4v-13l-5 4zM17 10l5 5M22 10l-5 5"/></svg>',
    map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20zM9 4v13.5M15 6.5V20"/></svg>',
    cog: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.4"/><circle cx="9" cy="17" r="2.4"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    tick: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l5 5L19 7"/></svg>',
    look: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v9M12 18.5v.1"/></svg>'
  };

  /* ---------------- words and labelled numbers ----------------
     **bold**            strong
     [[fixed cost]]      a key word you can tap for its meaning
     [[Rent|fixed cost]] shows "Rent", explains "fixed cost"
     {f:£30|rent for tonight|You pay Grimble £30 for this spot.}  a number that always carries its label */
  G.KIND = {
    d: ['Distance', 'How far it is from one place to another.'],
    h: ['Height', 'How high something is above sea level.'],
    w: ['Water', 'An amount of water, such as rainfall or river discharge.'],
    c: ['Temperature', 'How hot or cold it is.'],
    m: ['Money', 'An amount of money.'],
    q: ['How many', 'A count of things, such as people or homes.'],
    i: ['Percentage', 'How many out of every 100.'],
    y: ['Date', 'When something happened.'],
    s: ['Knowledge stars', 'You earn them by showing you understand. They can’t be bought.']
  };
  const MARK = /\*\*(.+?)\*\*|\[\[(.+?)\]\]|\{([a-z]):([^|}]+)\|([^|}]*)(?:\|([^}]*))?\}/g;
  G.T = function (s) {
    if (s === undefined || s === null) return '';
    /* the joiner keeps a full stop or comma on the same line as the word before it */
    return String(s).replace(MARK, (m, b, k, kind, val, lab, why) => {
      if (b) return `<b>${G.T(b)}</b>`;
      if (k) { const [show, key] = k.split('|'); return `<button type="button" class="kw" data-w="${G.esc((key || show).toLowerCase())}">${show}</button>`; }
      return `<button type="button" class="n k-${kind}" data-k="${kind}" data-v="${G.esc(val)}" data-l="${G.esc(lab)}"${why ? ` data-why="${G.esc(why)}"` : ''}><b>${val}</b>${lab ? `<i>${lab}</i>` : ''}</button>`;
    }).replace(/(<\/button>(?:<\/b>)?)([,.:;!?’”)])/g, '$1&#8288;$2');
  };
  /* the same words and numbers, for use inside a button (nothing in it can be tapped by itself) */
  G.TF = s => G.T(s).replace(/<button type="button" class="(n k-|kw)/g, '<span class="$1').replace(/<\/button>/g, '</span>');
  G.plain = s => String(s || '').replace(MARK, (m, b, k, kind, val, lab) => b ? G.plain(b) : (k ? k.split('|')[0] : val + (lab ? ' ' + lab : '')));
  G.word = function (key) {
    key = key.toLowerCase();
    return G.words[key] || G.words[key.replace(/ies$/, 'y')] || G.words[key.replace(/(ch|sh|x|ss)es$/, '$1')] || G.words[key.replace(/s$/, '')] || null;
  };

  let popClose = null;
  G.pop = function (html) {
    G.unpop();
    const pop = document.getElementById('pop'), veil = G.h('<button type="button" class="veil" aria-label="Close"></button>');
    pop.innerHTML = html + '<button type="button" class="btn main">Got it</button>';
    pop.hidden = false; document.body.appendChild(veil);
    popClose = () => { pop.hidden = true; veil.remove(); popClose = null; };
    veil.onclick = popClose; G.$('.btn', pop).onclick = popClose;
    G.snd && G.snd('tick');
  };
  G.unpop = () => popClose && popClose();
  document.addEventListener('click', e => {
    const w = e.target.closest && e.target.closest('.kw'), n = e.target.closest && e.target.closest('button.n');
    if (w && !w.closest('.noexplain')) { const d = G.word(w.dataset.w); if (d) { e.stopPropagation(); G.pop(`<h3>${G.cap(w.dataset.w)}</h3><p>${d}</p>`); } }
    else if (n && !n.closest('.noexplain')) {
      const k = G.KIND[n.dataset.k] || ['', ''];
      e.stopPropagation();
      G.pop(`<h3 class="t-${n.dataset.k}">${n.dataset.v} ${n.dataset.l}</h3><p>${n.dataset.why ? n.dataset.why : ''}</p><p><b>${k[0]}</b> means: ${k[1].charAt(0).toLowerCase() + k[1].slice(1)}</p>`);
    }
  }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') G.unpop(); });

  /* ---------------- drag and drop, with tap instead ----------------
     Every card can be dragged, or tapped and then the place tapped. If only one card is free, just tap the place.
     With one:true there is only one place to put things, so a single tap on the card is enough. */
  G.dnd = function (opts) {
    /* opts: root, cards() -> elements, spots() -> elements, drop(card, spot), pick(card) */
    let sel = null;
    const clear = () => { if (sel) sel.classList.remove('sel'); sel = null; opts.spots().forEach(s => s.classList.remove('hot')); };
    const choose = c => { clear(); sel = c; c.classList.add('sel'); opts.spots().forEach(s => s.classList.add('hot')); G.snd('tick'); opts.pick && opts.pick(c); };
    const hit = (x, y) => opts.spots().find(s => { const r = s.getBoundingClientRect(); return x > r.left - 14 && x < r.right + 14 && y > r.top - 14 && y < r.bottom + 14; });
    const live = c => c && c.isConnected && !c.disabled && !c.classList.contains('used');
    function bindCard(c) {
      if (c._dnd) return; c._dnd = true;
      c.addEventListener('pointerdown', e => {
        if (!live(c) || (e.button && e.button !== 0)) return;
        const r = c.getBoundingClientRect(), ox = e.clientX - r.left, oy = e.clientY - r.top, sx = e.clientX, sy = e.clientY;
        let fly = null, over = null; const id = e.pointerId;
        try { c.setPointerCapture(id); } catch (er) {}
        const move = ev => {
          if (ev.pointerId !== id) return;
          if (!fly && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 9) {
            fly = c.cloneNode(true); fly.classList.add('fly'); fly.classList.remove('sel'); fly.style.width = r.width + 'px'; fly.style.height = r.height + 'px'; document.body.appendChild(fly); c.classList.add('ghost'); clear(); G.snd('tick');
          }
          if (fly) { fly.style.left = ev.clientX - ox + 'px'; fly.style.top = ev.clientY - oy + 'px'; const h = hit(ev.clientX, ev.clientY); if (h !== over) { over && over.classList.remove('over'); h && h.classList.add('over'); over = h; } }
        };
        const up = ev => {
          if (ev.pointerId !== id) return;
          c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', cancel);
          if (fly) { fly.remove(); c.classList.remove('ghost'); over && over.classList.remove('over'); c._dragged = Date.now(); const h = hit(ev.clientX, ev.clientY); if (h && live(c)) opts.drop(c, h); }
        };
        const cancel = ev => { fly && fly.remove(); c.classList.remove('ghost'); over && over.classList.remove('over'); c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', cancel); };
        c.addEventListener('pointermove', move); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', cancel);
      });
      c.addEventListener('click', e => { if (c._dragged && Date.now() - c._dragged < 350) return; if (!live(c)) return; e.stopPropagation(); if (opts.one) { clear(); opts.drop(c, opts.oneSpot ? opts.oneSpot() : opts.spots()[0]); } else if (sel === c) clear(); else choose(c); });
    }
    function bindSpot(s) {
      if (s._dnd) return; s._dnd = true;
      s.addEventListener('click', e => {
        const free = opts.cards().filter(live);
        let c = live(sel) ? sel : (free.length === 1 ? free[0] : null);
        if (c) { clear(); opts.drop(c, s); } else if (opts.empty) opts.empty(s);
        else G.toast('Tap a card first, then tap here.');
      });
    }
    const api = { refresh: () => { opts.cards().forEach(bindCard); opts.spots().forEach(bindSpot); }, clear };
    api.refresh();
    return api;
  };

  /* ---------------- little rewards ---------------- */
  G.toast = t => { G.$$('.toast').forEach(x => x.remove()); const e = G.h(`<div class="toast" role="status">${t}</div>`); document.body.appendChild(e); setTimeout(() => e.remove(), 2350); };
})();
