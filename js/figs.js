/* Every graph and practice map in the game is drawn here, from numbers. Nothing is copied from a real exam or an Ordnance Survey map.
   Each function gives back an SVG as text. Colours come from css/theme.css, so they work in light and dark.
   Every axis says what it shows and its unit. */
(function () {
  const G = window.G, F = G.fig = {}, esc = G.esc, r1 = n => Math.round(n * 10) / 10;
  const C = ['var(--c-2f7de1)', 'var(--coral)', 'var(--c-1e9e77)', 'var(--c-7c4dbb)', 'var(--sun-d)', 'var(--c-7e9aa0)']; F.C = C;
  const svg = (w, h, alt, body) => `<svg class="gfig" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(alt)}">${body}</svg>`;
  const txt = (x, y, s, o) => { o = o || {}; return `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${o.a || 'middle'}" font-size="${o.s || 12}" fill="${o.c || 'var(--ink)'}"${o.b ? ' font-weight="700"' : ''}${o.r ? ` transform="rotate(${o.r} ${r1(x)} ${r1(y)})"` : ''}>${esc(s)}</text>`; };
  const line = (a, b, c, d, col, w, dash) => `<line x1="${r1(a)}" y1="${r1(b)}" x2="${r1(c)}" y2="${r1(d)}" stroke="${col || 'var(--ink)'}" stroke-width="${w || 1}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  const path = (P, col, w, fill) => `<path d="M${P.map(p => p.map(r1).join(' ')).join('L')}" fill="${fill || 'none'}" stroke="${col || 'var(--ink)'}" stroke-width="${w || 2.4}" stroke-linejoin="round" stroke-linecap="round"/>`;
  Object.assign(F, { svg, txt, line, path });

  /* the frame: grid lines every step, with a thin line halfway so in-between values can be read */
  function frame(o) {
    const W = o.w || 360, H = o.h || 260, L = 52, R = o.right ? 50 : 14, T = 14, B = 50, y = v => H - B - (v - (o.min || 0)) / (o.max - (o.min || 0)) * (H - B - T); let s = '';
    for (let v = o.min || 0; v <= o.max + 1e-9; v += o.step) { s += line(L, y(v), W - R, y(v), 'var(--line)', 1) + txt(L - 6, y(v) + 4, G.num(r1(v)), { a: 'end' }); if (v + o.step / 2 < o.max) s += line(L, y(v + o.step / 2), W - R, y(v + o.step / 2), 'var(--line)', .5, '2 3'); }
    s += line(L, T, L, H - B) + line(L, H - B, W - R, H - B) + txt(13, (T + H - B) / 2, o.yl, { r: -90 }) + txt((L + W - R) / 2, H - 8, o.xl);
    return { W, H, L, R, T, B, y, s, iw: W - L - R };
  }

  /* bars: [[name, value], …]. blank: a bar left out, for "complete the graph" */
  F.bar = o => { const f = frame(o), n = o.data.length, w = f.iw / n; return svg(f.W, f.H, `Bar chart. ${o.yl} for each ${o.xl}`, f.s + o.data.map(([k, v], i) => { const x = f.L + w * i, g = o.touch ? 0 : w * .16; return (k === o.blank ? '' : `<rect x="${r1(x + g)}" y="${r1(f.y(v))}" width="${r1(w - g * 2)}" height="${r1(f.H - f.B - f.y(v))}" fill="${C[0]}" stroke="var(--ink)" stroke-width="1"/>`) + txt(x + w / 2, f.H - f.B + 16, k, { s: n > 7 ? 10 : 12 }); }).join('')); };
  /* a histogram is bars that touch, because the groups follow on from each other */
  F.histogram = o => F.bar(Object.assign({}, o, { touch: 1 }));

  /* lines: [{ n: name, d: [[x, y], …] }]. x runs from x0 to x1 */
  F.line = o => {
    const f = frame(o), x = v => f.L + (v - o.x0) / (o.x1 - o.x0) * f.iw; let s = f.s;
    for (let v = o.x0; v <= o.x1 + 1e-9; v += o.xstep) s += line(x(v), f.H - f.B, x(v), f.H - f.B + 4) + txt(x(v), f.H - f.B + 17, String(v));
    o.lines.forEach((l, i) => { s += path(l.d.map(([a, b]) => [x(a), f.y(b)]), C[i], 2.6); if (o.dots !== 0) s += l.d.map(([a, b]) => `<circle cx="${r1(x(a))}" cy="${r1(f.y(b))}" r="3" fill="${C[i]}"/>`).join(''); if (o.lines.length > 1) { const z = l.d[l.d.length - 1]; s += txt(x(z[0]) - 4, f.y(z[1]) - 8, l.n, { a: 'end', b: 1, c: C[i] }); } });
    return svg(f.W, f.H, `Line graph. ${o.yl} against ${o.xl}`, s);
  };

  /* scatter graph, with a line of best fit if fit is [slope, start] */
  F.scatter = o => { const f = frame(o), x = v => f.L + (v - o.x0) / (o.x1 - o.x0) * f.iw; let s = f.s; for (let v = o.x0; v <= o.x1 + 1e-9; v += o.xstep) s += line(x(v), f.H - f.B, x(v), f.H - f.B + 4) + txt(x(v), f.H - f.B + 17, G.num(v)); if (o.fit) { const q = v => o.fit[0] * v + o.fit[1]; s += line(x(o.fx[0]), f.y(q(o.fx[0])), x(o.fx[1]), f.y(q(o.fx[1])), C[1], 2.4); } s += o.data.map(([a, b, k]) => { const px = x(a), py = f.y(b); return line(px - 4, py - 4, px + 4, py + 4, 'var(--ink)', 2) + line(px - 4, py + 4, px + 4, py - 4, 'var(--ink)', 2) + (k ? txt(px + 7, py - 5, k, { a: 'start', b: 1 }) : ''); }).join(''); return svg(f.W, f.H, `Scatter graph. ${o.yl} against ${o.xl}`, s); };

  /* rain as bars (left axis), temperature as a line (right axis) */
  F.climate = o => {
    const f = frame({ min: 0, max: o.rmax, step: o.rstep, yl: 'Rainfall (mm)', xl: 'Month', right: 1 }), w = f.iw / 12, M = 'JFMAMJJASOND', ty = v => f.H - f.B - (v - o.tmin) / (o.tmax - o.tmin) * (f.H - f.B - f.T); let s = f.s;
    s += o.rain.map((v, i) => `<rect x="${r1(f.L + w * i + 2)}" y="${r1(f.y(v))}" width="${r1(w - 4)}" height="${r1(f.H - f.B - f.y(v))}" fill="${C[0]}"/>` + txt(f.L + w * (i + .5), f.H - f.B + 16, M[i])).join('');
    for (let v = o.tmin; v <= o.tmax; v += o.tstep) s += txt(f.W - f.R + 6, ty(v) + 4, G.num(v), { a: 'start', c: 'var(--loss-t)' });
    s += line(f.W - f.R, f.T, f.W - f.R, f.H - f.B) + txt(f.W - 10, (f.T + f.H - f.B) / 2, 'Temperature (°C)', { r: 90, c: 'var(--loss-t)' }) + path(o.temp.map((v, i) => [f.L + w * (i + .5), ty(v)]), C[1], 2.8) + o.temp.map((v, i) => `<circle cx="${r1(f.L + w * (i + .5))}" cy="${r1(ty(v))}" r="3" fill="${C[1]}"/>`).join('');
    return svg(f.W, f.H, 'Climate graph. Bars show rainfall in millimetres. The line shows temperature in degrees Celsius.', s);
  };

  /* storm hydrograph: rain bars [[hour, mm]], discharge line [[hour, cumecs]] */
  F.hydro = o => {
    const f = frame({ min: 0, max: o.qmax, step: o.qstep, yl: 'Discharge (cumecs)', xl: 'Time (hours)', right: 1 }), x = v => f.L + v / o.hours * f.iw, ry = v => f.H - f.B - v / o.rmax * (f.H - f.B - f.T); let s = f.s;
    for (let v = 0; v <= o.hours; v += o.hstep) s += line(x(v), f.H - f.B, x(v), f.H - f.B + 4) + txt(x(v), f.H - f.B + 17, String(v));
    const bw = f.iw / o.hours * .8; s += o.rain.map(([t, v]) => `<rect x="${r1(x(t) - bw / 2)}" y="${r1(ry(v))}" width="${r1(bw)}" height="${r1(f.H - f.B - ry(v))}" fill="${C[0]}"/>`).join('');
    for (let v = 0; v <= o.rmax; v += o.rstep) s += txt(f.W - f.R + 6, ry(v) + 4, G.num(v), { a: 'start', c: 'var(--price-t)' });
    s += line(f.W - f.R, f.T, f.W - f.R, f.H - f.B) + txt(f.W - 10, (f.T + f.H - f.B) / 2, 'Rainfall (mm)', { r: 90, c: 'var(--price-t)' });
    o.lines.forEach((l, i) => { s += path(l.d.map(([t, v]) => [x(t), f.y(v)]), C[1 + i], 2.8); if (o.lines.length > 1) { const p = l.d.reduce((a, b) => b[1] > a[1] ? b : a); s += txt(x(p[0]) + 5, f.y(p[1]) - 5, l.n, { a: 'start', b: 1, c: C[1 + i] }); } });
    return svg(f.W, f.H, 'Flood hydrograph. Bars show rainfall. The line shows river discharge.', s);
  };

  /* parts: [[name, percent], …]. The numbers are only written on it if show is on */
  const key = (P, x, y) => P.map(([k], i) => `<rect x="${x}" y="${y + i * 22}" width="14" height="14" fill="${C[i]}" stroke="var(--ink)"/>` + txt(x + 20, y + 11 + i * 22, k, { a: 'start' })).join('');
  F.pie = o => { let a = -90; const R = 88, cx = 104, cy = 108, pt = (d, r) => [cx + r * Math.cos(d * Math.PI / 180), cy + r * Math.sin(d * Math.PI / 180)]; return svg(360, 216, 'Pie chart', o.data.map(([k, v], i) => { const b = a + v * 3.6, p = pt(a, R), q = pt(b, R), m = pt((a + b) / 2, R * .64), s = `<path d="M${cx} ${cy}L${p.map(r1).join(' ')}A${R} ${R} 0 ${v > 50 ? 1 : 0} 1 ${q.map(r1).join(' ')}Z" fill="${C[i]}" stroke="var(--card)" stroke-width="2"/>` + (o.show && k !== o.hide ? txt(m[0], m[1] + 4, v + '%', { c: 'var(--on)', b: 1, s: 13 }) : ''); a = b; return s; }).join('') + key(o.data, 214, 40)); };
  F.divided = o => { const x = v => 16 + v * 3.28; let s = '', a = 0; o.data.forEach(([k, v], i) => { s += `<rect x="${r1(x(a))}" y="20" width="${r1(v * 3.28)}" height="52" fill="${C[i]}" stroke="var(--ink)"/>`; a += v; }); for (let v = 0; v <= 100; v += 5) s += line(x(v), 72, x(v), v % 10 ? 77 : 81) + (v % 20 ? '' : txt(x(v), 95, String(v))); return svg(360, 128 + o.data.length * 22, 'Divided bar chart, from 0 to 100 percent', s + txt(180, 113, 'Percentage (%)') + key(o.data, 16, 126)); };

  /* males on the left, females on the right */
  F.pyramid = o => { const n = o.ages.length, bh = 190 / n, mx = 154, fx = 206, k = 130 / o.max; let s = txt(90, 14, 'Male', { b: 1 }) + txt(270, 14, 'Female', { b: 1 }); o.ages.forEach((a, i) => { const y = 212 - (i + 1) * bh; s += `<rect x="${r1(mx - o.m[i] * k)}" y="${r1(y)}" width="${r1(o.m[i] * k)}" height="${r1(bh - 2)}" fill="${C[0]}"/><rect x="${fx}" y="${r1(y)}" width="${r1(o.f[i] * k)}" height="${r1(bh - 2)}" fill="${C[1]}"/>` + txt(180, y + bh / 2 + 3, a, { s: 11 }); }); for (let v = 0; v <= o.max; v += o.step) s += [mx - v * k, fx + v * k].map(x => line(x, 212, x, 217) + txt(x, 230, String(v)) + line(x, 22, x, 212, 'var(--line)', .6, '2 3')).join(''); return svg(360, 252, 'Population pyramid. Males on the left, females on the right, youngest at the bottom.', s + txt(180, 247, 'Percentage of the population (%)')); };

  /* one little person is worth `each`. A half person is worth half */
  F.pictogram = o => { const man = (x, y, half) => `<g${half ? ` clip-path="inset(0 50% 0 0)"` : ''} transform="translate(${x} ${y})"><circle cx="9" cy="5" r="5" fill="${C[0]}"/><path d="M2 26v-9q0-6 7-6t7 6v9z" fill="${C[0]}"/></g>`; let s = ''; o.data.forEach(([k, v], i) => { const y = 14 + i * 38, n = v / o.each; s += txt(88, y + 19, k, { a: 'end' }); for (let j = 0; j < Math.ceil(n); j++) s += man(98 + j * 25, y, j + 1 > n); }); const y = 24 + o.data.length * 38; return svg(360, y + 34, `Pictogram. Each symbol is ${o.each} ${o.unit}`, s + `<rect x="60" y="${y - 6}" width="240" height="36" rx="8" fill="none" stroke="var(--line)"/>` + man(74, y - 1) + txt(104, y + 17, `= ${G.num(o.each)} ${o.unit}`, { a: 'start' })); };

  /* ---------------- maps that show data ---------------- */
  /* a made-up county of six areas */
  const AREA = { A: [[20, 20], [130, 14], [142, 96], [60, 112], [16, 84]], B: [[130, 14], [252, 24], [240, 104], [142, 96]], C: [[252, 24], [342, 44], [334, 128], [240, 104]], D: [[16, 84], [60, 112], [142, 96], [150, 190], [70, 206], [24, 168]], E: [[142, 96], [240, 104], [248, 200], [150, 190]], F: [[240, 104], [334, 128], [318, 206], [248, 200]] }, MID = { A: [78, 62], B: [190, 60], C: [290, 76], D: [84, 156], E: [196, 150], F: [284, 162] };
  F.areas = Object.keys(AREA); F.mid = MID; const ground = f => F.areas.map(a => `<path d="M${AREA[a].map(p => p.join(' ')).join('L')}Z" fill="${f ? f(a) : 'var(--card)'}" stroke="var(--ink)" stroke-width="1.4"/>`).join('');
  /* choropleth: darker means more. bands: [[label, top], …] */
  F.choropleth = o => { const S = ['.12', '.34', '.6', '.9'], b = v => o.bands.findIndex(x => v <= x[1]); return svg(360, 300, `Choropleth map. ${o.title}`, `<rect x="8" y="6" width="344" height="208" fill="var(--card)"/>` + F.areas.map(a => `<path d="M${AREA[a].map(p => p.join(' ')).join('L')}Z" fill="${C[0]}" fill-opacity="${S[b(o.v[a])]}" stroke="var(--ink)" stroke-width="1.4"/><circle cx="${MID[a][0]}" cy="${MID[a][1]}" r="11" fill="var(--card)"/>` + txt(MID[a][0], MID[a][1] + 5, a, { b: 1, s: 14 })).join('') + txt(16, 232, o.title, { a: 'start', b: 1 }) + o.bands.map(([k], i) => `<rect x="${16 + (i % 2) * 165}" y="${244 + Math.floor(i / 2) * 26}" width="20" height="16" fill="${C[0]}" fill-opacity="${S[i]}" stroke="var(--ink)"/>` + txt(42 + (i % 2) * 165, 257 + Math.floor(i / 2) * 26, k, { a: 'start' })).join('')); };
  /* dot map: each dot is worth `each` */
  F.dots = o => { let s = ''; F.areas.forEach(a => { const n = o.v[a] / o.each, [x, y] = MID[a]; for (let i = 0; i < n; i++) { const c = i % 4, q = Math.floor(i / 4); s += `<circle cx="${x - 21 + c * 14}" cy="${y + 4 + q * 11}" r="3.6" fill="${C[1]}"/>`; } s += txt(x, y - 12, a, { b: 1, s: 14 }); }); return svg(360, 246, `Dot map. Each dot is ${o.each} ${o.unit}`, ground() + s + `<circle cx="24" cy="232" r="3.6" fill="${C[1]}"/>` + txt(34, 236, `= ${G.num(o.each)} ${o.unit}`, { a: 'start' })); };
  /* proportional circles: the AREA of the circle matches the number */
  F.prop = o => { const k = 26 / Math.sqrt(o.max); return svg(360, 280, 'Map with proportional circles', ground() + F.areas.map(a => `<circle cx="${MID[a][0]}" cy="${MID[a][1]}" r="${r1(k * Math.sqrt(o.v[a]))}" fill="${C[2]}" fill-opacity=".55" stroke="var(--ink)"/>` + txt(MID[a][0], MID[a][1] + 5, a, { b: 1, s: 14 })).join('') + txt(16, 246, 'Key:', { a: 'start', b: 1 }) + o.key.map((v, i) => { const x = 84 + i * 96, r = k * Math.sqrt(v); return `<circle cx="${x}" cy="244" r="${r1(r)}" fill="${C[2]}" fill-opacity=".55" stroke="var(--ink)"/>` + txt(x + r + 5, 249, G.num(v), { a: 'start' }); }).join('')); };
  /* desire lines are straight, one for each journey. Flow lines get thicker as the number goes up */
  F.flow = o => { const T = MID[o.to]; return svg(360, 256, o.thick ? 'Flow line map' : 'Desire line map', ground() + F.areas.filter(a => a !== o.to && o.v[a]).map(a => { const p = MID[a]; if (o.thick) return line(p[0], p[1], T[0], T[1], C[3], o.v[a] / o.each); let s = ''; for (let i = 0; i < o.v[a]; i++) { const d = (i - (o.v[a] - 1) / 2) * 5, dx = T[0] - p[0], dy = T[1] - p[1], q = Math.hypot(dx, dy); s += line(p[0] - dy / q * d, p[1] + dx / q * d, T[0], T[1], C[3], 1.6); } return s; }).join('') + F.areas.map(a => `<circle cx="${MID[a][0]}" cy="${MID[a][1]}" r="11" fill="${a === o.to ? 'var(--sun)' : 'var(--card)'}" stroke="var(--ink)"/>` + txt(MID[a][0], MID[a][1] + 5, a, { b: 1, s: 14, c: a === o.to ? 'var(--onsun)' : 0 })).join('') + (o.thick ? [1, 2, 4].map((n, i) => line(20 + i * 112, 238, 48 + i * 112, 238, C[3], n * 2) + txt(54 + i * 112, 242, G.num(n * 2 * o.each), { a: 'start' })).join('') : line(20, 238, 48, 238, C[3], 1.6) + txt(54, 242, `= 1 ${o.unit}`, { a: 'start' }))); };

  /* ---------------- practice maps ----------------
     1 square is 1 km. x and y are in kilometres from the bottom left, so 32.4 east and 41.7 north is 324417 */
  const K = 62, PAD = 30;
  const SYM = {
    church: ['Church', s => `<path d="M-7 8V-1L0-7l7 6v9z" fill="var(--card)" stroke="var(--ink)" stroke-width="1.8"/><path d="M0-7v-8M-3.500-12h7" stroke="var(--ink)" stroke-width="1.800"/>`],
    camp: ['Campsite', () => `<path d="M-9 8 0-8 9 8z" fill="${C[0]}" stroke="var(--ink)" stroke-width="1.500"/><path d="M-3 8 0 1l3 7z" fill="var(--card)"/>`],
    park: ['Car park', () => `<rect x="-9" y="-9" width="18" height="18" rx="3" fill="${C[3]}"/><text y="5.500" text-anchor="middle" font-size="15" font-weight="700" fill="var(--on)">P</text>`],
    farm: ['Farm', () => `<path d="M-9 8V-2L0-8l9 6V8z" fill="${C[1]}" stroke="var(--ink)" stroke-width="1.500"/>`],
    mast: ['Mast', () => `<path d="M-6 9 0-9 6 9M-4 3h8M-2.500-2h5" fill="none" stroke="var(--ink)" stroke-width="2"/>`],
    school: ['School', () => `<rect x="-10" y="-5" width="20" height="13" fill="var(--sun)" stroke="var(--ink)" stroke-width="1.500"/><path d="M0-13h7v4H0z" fill="${C[1]}"/><path d="M0-5v-8" stroke="var(--ink)" stroke-width="1.6"/>`]
  };
  /* lines that join places with the same number, and a point between two of them */
  F.iso = o => { const E = o.v.map((n, k) => [150 - k * 36, 92 - k * 22]), a = -.55; const m = (E[o.i][0] + (E[o.i + 1] || [0, 0])[0]) / 2, q = (E[o.i][1] + (E[o.i + 1] || [0, 0])[1]) / 2, x = 180 + m * Math.cos(a), y = 106 + q * Math.sin(a); return svg(360, 212, 'Isoline map. Lines join places with the same noise level', `<rect x="4" y="4" width="352" height="204" rx="8" fill="var(--card)"/>` + E.map(([rx, ry], k) => `<ellipse cx="180" cy="106" rx="${rx}" ry="${ry}" fill="${C[1]}" fill-opacity=".1" stroke="${C[1]}" stroke-width="2"/><rect x="164" y="${106 + ry - 9}" width="32" height="18" rx="4" fill="var(--card)"/>` + txt(180, 106 + ry + 5, String(o.v[k]), { b: 1 })).join('') + `<circle cx="${r1(x)}" cy="${r1(y)}" r="5" fill="var(--ink)"/>` + txt(x + 13, y + 5, 'P', { b: 1, s: 15 })); };
  F.dispersion = o => { const f = frame(o), w = f.iw / o.S.length; return svg(f.W, f.H, `Dispersion graph. ${o.yl} at each ${o.xl}`, f.s + o.S.map((k, i) => { const x = f.L + w * (i + .5); return txt(x, f.H - f.B + 17, k, { b: 1 }) + o.d[i].map(v => `<circle cx="${r1(x)}" cy="${r1(f.y(v))}" r="4.2" fill="${C[0]}" stroke="var(--ink)" stroke-width="1"/>`).join(''); }).join('')); };
  F.SYM = SYM;
  /* o: e, n (numbers of the bottom-left lines), cols, rows, things [[kind, x, y, name]], hills [{x, y, top, step, r}], river [[x, y]], road, line [A, B] */
  F.map = o => {
    const c = o.cols || 5, r = o.rows || 4, W = PAD * 2 + c * K, H = PAD + 24 + r * K, X = x => PAD + (x - o.e) * K, Y = y => 12 + r * K - (y - o.n) * K, id = 'm' + Math.abs(o.e * 100 + o.n) + c + r; let s = `<clipPath id="${id}"><rect x="${PAD}" y="12" width="${c * K}" height="${r * K}"/></clipPath><rect x="${PAD}" y="12" width="${c * K}" height="${r * K}" fill="var(--c-ddebd9)"/><g clip-path="url(#${id})">`;
    (o.hills || []).forEach(q => { const m = Math.round((q.top - q.base) / q.step); for (let i = 0; i <= m; i++) { const v = q.base + i * q.step, k = (1 - i / (m + 1)) * q.r * K; s += `<ellipse cx="${X(q.x)}" cy="${Y(q.y)}" rx="${r1(k * (q.sx || 1))}" ry="${r1(k)}" fill="none" stroke="var(--sun-d)" stroke-width="${v % (q.step * 5) ? 1.1 : 2}"/><text x="${X(q.x)}" y="${r1(Y(q.y) + k + 3.5)}" text-anchor="middle" font-size="10" fill="var(--gold-t)" stroke="var(--c-ddebd9)" stroke-width="3" paint-order="stroke">${v}</text>`; } });
    if (o.river) s += path(o.river.map(p => [X(p[0]), Y(p[1])]), C[0], 4); if (o.road) s += path(o.road.map(p => [X(p[0]), Y(p[1])]), 'var(--ink)', 6) + path(o.road.map(p => [X(p[0]), Y(p[1])]), 'var(--sun)', 3.4);
    s += '</g>'; for (let i = 0; i <= c; i++) s += line(PAD + i * K, 12, PAD + i * K, 12 + r * K, 'var(--price-t)', .9) + txt(PAD + i * K, 12 + r * K + 16, String(o.e + i), { c: 'var(--price-t)', b: 1, s: 13 }); for (let i = 0; i <= r; i++) s += line(PAD, 12 + i * K, PAD + c * K, 12 + i * K, 'var(--price-t)', .9) + txt(PAD - 15, 12 + r * K - i * K + 5, String(o.n + i), { c: 'var(--price-t)', b: 1, s: 13 });
    if (o.cut) { const [a, b] = o.cut; s += line(X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), 'var(--loss-t)', 2.4, '6 4') + txt(X(a[0]) - 9, Y(a[1]) + 5, 'A', { b: 1, s: 15, c: 'var(--loss-t)' }) + txt(X(b[0]) + 9, Y(b[1]) + 5, 'B', { b: 1, s: 15, c: 'var(--loss-t)' }); }
    s += (o.things || []).map(([k, x, y, n]) => `<g transform="translate(${r1(X(x))} ${r1(Y(y))})">${SYM[k][1]()}</g>` + (n ? txt(X(x) + 13, Y(y) + 5, n, { b: 1, s: 14, a: 'start' }) : '')).join('') + (o.dots || []).map(([n, x, y]) => `<circle cx="${r1(X(x))}" cy="${r1(Y(y))}" r="4" fill="var(--loss-t)"/>` + txt(X(x) + 8, Y(y) - 5, n, { b: 1, s: 14, a: 'start', c: 'var(--loss-t)' })).join('');
    s += `<path d="M${W - 12} 40v-22m-4.500 6 4.500-7 4.500 7" fill="none" stroke="var(--ink)" stroke-width="2"/>` + txt(W - 12, 54, 'N', { b: 1 });
    const by = H + 2; s += line(PAD, by, PAD + 2 * K, by, 'var(--ink)', 2) + [0, 1, 2].map(i => line(PAD + i * K, by - 5, PAD + i * K, by + 5, 'var(--ink)', 2) + txt(PAD + i * K, by + 18, i + (i === 2 ? ' km' : ''))).join('');
    const used = Array.from(new Set((o.things || []).map(t => t[0]))); s += used.map((k, i) => `<g transform="translate(${PAD + 10 + (i % 3) * 112} ${by + 40 + Math.floor(i / 3) * 26})">${SYM[k][1]()}</g>` + txt(PAD + 25 + (i % 3) * 112, by + 45 + Math.floor(i / 3) * 26, SYM[k][0], { a: 'start' })).join('');
    return svg(W, by + 28 + Math.ceil(used.length / 3) * 26, 'Practice map. Each square is one kilometre wide.', s);
  };
  /* the shape of the land along a line, seen from the side */
  F.section = o => { const f = frame({ w: 300, h: 170, min: 0, max: o.max, step: o.step, yl: 'Height (m)', xl: 'Distance from A to B (km)' }), x = v => f.L + v / o.len * f.iw, P = o.d.map(([a, b]) => [x(a), f.y(b)]); let s = f.s + path([[x(0), f.y(0)]].concat(P, [[x(o.len), f.y(0)]]), 'none', 0, 'var(--c-cdebd6)') + path(P, C[2], 2.6); for (let v = 0; v <= o.len; v++) s += txt(x(v), f.H - f.B + 17, String(v)); return svg(f.W, f.H, 'Cross-section', s); };
})();
