/* Finish a graph by hand: drag with a finger, a mouse or a Pencil, or use the buttons.
   q.hand = { t: 'bar' | 'dot' | 'pt' | 'fit' | 'pie', … }. The answer is a number, or two numbers for 'pt' and 'fit'.
   The graph is drawn by js/figs.js, and the two share the same edges: L, R, T and B below. */
(function () {
  const G = window.G, { $, $$ } = G, F = G.fig, H = G.hand = {}, W = 360, h = 260, L = 52, R = 14, T = 14, B = 50, r1 = n => Math.round(n * 10) / 10;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), snap = (v, s) => Math.round(Math.round(v / s) * s * 100) / 100;
  const Y = (o, v) => h - B - (v - o.min) / (o.max - o.min) * (h - B - T), unY = (o, y) => o.min + (h - B - y) / (h - B - T) * (o.max - o.min);
  const X = (o, v) => L + (v - o.x0) / (o.x1 - o.x0) * (W - L - R), unX = (o, x) => o.x0 + (x - L) / (W - L - R) * (o.x1 - o.x0);
  const PIE = { x: 120, y: 112, r: 84 }, at = (pc, r) => { const a = (pc * 3.6 - 90) * Math.PI / 180; return [PIE.x + r * Math.cos(a), PIE.y + r * Math.sin(a)]; };
  /* where the thing to drag is, for an answer v */
  H.spots = (o, v) => o.t === 'bar' || o.t === 'dot' ? [[L + (W - L - R) / o.n * (o.i + .5), Y(o, v)]] : o.t === 'pt' ? [[X(o, v[0]), Y(o, v[1])]] : o.t === 'fit' ? [[X(o, o.xa), Y(o, v[0])], [X(o, o.xb), Y(o, v[1])]] : [at(o.from + v, PIE.r)];
  const draw = (o, v, col, dash) => {
    const S = H.spots(o, v), d = dash ? ' stroke-dasharray="6 4"' : ''; let s = '';
    if (o.t === 'bar') { const w = (W - L - R) / o.n; s = `<rect x="${r1(S[0][0] - w * .34)}" y="${r1(S[0][1])}" width="${r1(w * .68)}" height="${r1(Math.max(0, h - B - S[0][1]))}" fill="${col}" fill-opacity="${dash ? .12 : .4}" stroke="${col}" stroke-width="2.4"${d}/>`; }
    if (o.t === 'dot') s = `<path d="M${[[S[0][0] - (W - L - R) / o.n, Y(o, o.near[0])], S[0], [S[0][0] + (W - L - R) / o.n, Y(o, o.near[1])]].map(p => p.map(r1).join(' ')).join('L')}" fill="none" stroke="${col}" stroke-width="2.4"${d}/>`;
    if (o.t === 'fit') s = `<path d="M${S.map(p => p.map(r1).join(' ')).join('L')}" stroke="${col}" stroke-width="3"${d}/>`;
    if (o.t === 'pie') s = `<path d="M${PIE.x} ${PIE.y}L${S[0].map(r1).join(' ')}" stroke="${col}" stroke-width="3.4"${d}/>`;
    if (o.t === 'pt') return s + `<path d="M${r1(S[0][0] - 6)} ${r1(S[0][1] - 6)}l12 12m0-12l-12 12" stroke="${col}" stroke-width="3.4" stroke-linecap="round"/>`;
    return s;
  };
  const grips = (o, v) => H.spots(o, v).map(p => `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${o.t === 'pt' ? 15 : 9}" fill="${o.t === 'pt' ? 'none' : 'var(--card)'}" stroke="var(--coral)" stroke-width="3"/>`).join('');
  const put = (fig, s) => fig.replace('</svg>', s + '</svg>');
  /* the finished graph, and my try beside it */
  H.right = q => put(q.fig, draw(q.hand, q.ans, 'var(--c-1e9e77)'));
  H.both = (q, v) => put(v === undefined ? q.fig : put(q.fig, draw(q.hand, v, 'var(--coral)', 1)), draw(q.hand, q.ans, 'var(--c-1e9e77)'));
  const start = o => o.t === 'pt' ? [snap((o.x0 + o.x1) / 2, o.sx), snap((o.min + o.max) / 2, o.sy)] : o.t === 'fit' ? [snap((o.min + o.max) / 2, 1), snap((o.min + o.max) / 2, 1)] : o.t === 'pie' ? 2 : o.min;
  const BT = { bar: [['Up', 0, 1], ['Down', 0, -1]], dot: [['Up', 0, 1], ['Down', 0, -1]], pie: [['Bigger', 0, 1], ['Smaller', 0, -1]], pt: [['Left', 0, -1], ['Right', 0, 1], ['Up', 1, 1], ['Down', 1, -1]], fit: [['Left end up', 0, 1], ['Left end down', 0, -1], ['Right end up', 1, 1], ['Right end down', 1, -1]] };
  const DRAG = { bar: 'Drag the circle to the top of the bar.', dot: 'Drag the circle to the right height.', pt: 'Drag the cross to the right place.', fit: 'Drag each end of the line.', pie: 'Drag the line to the right place.' };
  H.box = (q, st) => st.done ? '' : `<p class="say">${DRAG[q.hand.t]} Or use the buttons.</p><div class="nudge">${BT[q.hand.t].map((b, i) => `<button type="button" class="chip" data-n="${i}">${b[0]}</button>`).join('')}</div>`;
  H.bind = (e, q, st, ready) => {
    const s = $('.qbody .fig .gfig', e), o = q.hand; if (!s || st.done) return; let v = st.v === undefined ? start(o) : st.v, k = -1; const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); s.appendChild(g); s.classList.add('handy');
    const paint = () => { g.innerHTML = draw(o, v, 'var(--coral)') + grips(o, v); }, set = (x, quiet) => { v = x; paint(); if (!quiet) ready(v); }; paint();
    const fit = (x, y) => { if (o.t === 'pt') return [clamp(snap(unX(o, x), o.sx), o.x0, o.x1), clamp(snap(unY(o, y), o.sy), o.min, o.max)]; if (o.t === 'pie') { let p = (Math.atan2(y - PIE.y, x - PIE.x) * 180 / Math.PI + 90 + 360) % 360 / 3.6; if (p < o.from / 2) p += 100; return clamp(Math.round(p - o.from), 1, 99 - o.from); } const a = clamp(snap(unY(o, y), o.s || 1), o.min, o.max); return o.t === 'fit' ? v.map((z, i) => i === k ? a : z) : a; };
    const pos = ev => { const m = s.getScreenCTM().inverse(), p = s.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; const z = p.matrixTransform(m); return [z.x, z.y]; };
    s.onpointerdown = ev => { const p = pos(ev); k = 0; if (o.t === 'fit') { const S = H.spots(o, v); k = Math.abs(p[0] - S[0][0]) < Math.abs(p[0] - S[1][0]) ? 0 : 1; } s.setPointerCapture(ev.pointerId); set(fit(p[0], p[1])); ev.preventDefault(); };
    s.onpointermove = ev => { if (k < 0) return; const p = pos(ev); set(fit(p[0], p[1]), 1); }; s.onpointerup = s.onpointercancel = () => { if (k < 0) return; k = -1; ready(v); G.snd('tick'); };
    $$('.nudge button', e).forEach(b => b.onclick = () => { const [, i, d] = BT[o.t][+b.dataset.n]; if (o.t === 'pt') set([clamp(snap(v[0] + (i ? 0 : d * o.sx), o.sx), o.x0, o.x1), clamp(snap(v[1] + (i ? d * o.sy : 0), o.sy), o.min, o.max)]); else if (o.t === 'fit') set(v.map((z, j) => j === i ? clamp(z + d, o.min, o.max) : z)); else if (o.t === 'pie') set(clamp(v + d, 1, 99 - o.from)); else set(clamp(snap(v + d * (o.s || 1), o.s || 1), o.min, o.max)); });
  };
  H.mark = (q, v) => Array.isArray(q.ans) ? Array.isArray(v) && q.ans.every((a, i) => Math.abs(a - v[i]) <= q.tol[i] + 1e-6) : Math.abs(v - q.ans) <= (q.tol || 0) + 1e-6;
  H.say = (q, v) => q.hand.t === 'fit' ? (v === q.ans ? 'the green line' : 'My line') : q.hand.t === 'pt' ? `${v[0]} ${q.hand.ux} along, ${v[1]} ${q.hand.uy} up` : `${G.num(v)}${q.unit === '%' ? '' : ' '}${q.unit}`;
  H.why = (q, v) => { const o = q.hand;
    if (o.t === 'fit') { const a = v[0] - q.ans[0], b = v[1] - q.ans[1]; return { did: a > q.tol[0] && b > q.tol[1] ? 'Your line is too high. Most crosses are below it.' : a < -q.tol[0] && b < -q.tol[1] ? 'Your line is too low. Most crosses are above it.' : 'Your line doesn’t follow the slope of the crosses.', fix: 'Put about the same number of crosses on each side.' }; }
    if (o.t === 'pt') return v[0] === q.ans[1] || Math.abs(v[0] - q.ans[0]) > q.tol[0] ? { did: `You went ${v[0]} ${o.ux} along.`, fix: `Go ${q.ans[0]} ${o.ux} along first. Then go up.` } : { did: `You went ${v[1]} ${o.uy} up.`, fix: `Check the numbers up the side. Go up to ${q.ans[1]}.` };
    if (o.t === 'pie') return { did: `Your slice is ${v}%.`, fix: `It starts at ${o.from}%, so count on from there.` };
    return { did: `You stopped at ${G.num(v)}.`, fix: `Go to ${G.num(q.ans)}. Check what each line on the side is worth.` }; };
})();
