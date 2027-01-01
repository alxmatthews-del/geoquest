/* Works out every skills question a second way, and checks each one can be answered fairly.
   Run: node tests/skills.js        (add a number to try more versions of each question: node tests/skills.js 2000) */
const { chromium } = require('playwright'), path = require('path'), R = path.join(__dirname, '..'), N = +process.argv[2] || 400;
/* the second way: slow and different on purpose. Each gets the plain numbers, never the game's working */
const take = a => { const b = a.slice(), o = []; while (b.length) { let k = 0; b.forEach((x, i) => { if (x < b[k]) k = i; }); o.push(b.splice(k, 1)[0]); } return o; };
const middle = a => { const s = take(a); while (s.length > 2) { s.shift(); s.pop(); } return s.length === 1 ? s[0] : (s[0] + s[1]) / 2; };
const peel = (a, big) => { let v = a[0]; for (const x of a) if (big ? x > v : x < v) v = x; return v; };
const pct = (p, t) => { let n = 0; while (n * t / 1000 < p - 1e-9) n++; return n / 10; };
const MON = 'January February March April May June July August September October November December'.split(' ');
/* go up the side to a total, across to the line, then down */
const up = (d, t) => { const i = d.findIndex(p => p[1] >= t), [a, b] = [d[i - 1], d[i]]; return a[0] + (b[0] - a[0]) * (t - a[1]) / (b[1] - a[1]); };
let LAB = {};
const LONG = {
  mean: a => { let m = 0; const off = m => a.reduce((s, x) => s + (x - m), 0); while (off(m) > 1e-6) m = Math.round((m + .1) * 10) / 10; return Math.abs(off(m)) < 1e-6 ? m : NaN; },
  median: middle, range: a => peel(a, 1) - peel(a, 0),
  mode: a => { let best = 0, v = null; a.forEach(x => { const n = a.filter(y => y === x).length; if (n > best) { best = n; v = x; } }); return v; },
  iqr: a => { const s = take(a), h = (s.length - 1) / 2; return middle(s.slice(h + 1)) - middle(s.slice(0, h)); },
  modal: f => { const i = f.indexOf(peel(f, 1)); return `${i * 10} to ${i * 10 + 9}`; },
  percent: ([n, t]) => pct(n, t), change: ([a, b]) => pct(Math.abs(b - a), a), ratio: ([v, b]) => { let n = 0; while (v > 0) { v -= b; n++; } return n; },
  bar: ([v, i]) => v[i], line: ([d, x]) => { const p = d.filter(q => q[0] < x).pop(), q = d.find(z => z[0] > x); return p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]); },
  'climate-range': a => peel(a, 1) - peel(a, 0), 'climate-wet': a => MON[a.findIndex(x => a.every(y => y <= x))],
  lag: ([rain, d]) => d.reduce((a, b) => b[1] > a[1] ? b : a)[0] - rain.reduce((a, b) => b[1] > a[1] ? b : a)[0],
  pie: ([a, b]) => { let n = 0; while (a + b + n < 100) n++; return n; }, divided: ([a, b, c]) => 100 - a - c, pyramid: ([m, f, i]) => m[i] + f[i], pictogram: ([v]) => v, histogram: ([f, i]) => f.slice(i, i + 2).reduce((x, y) => x + y),
  fit: ([k, c, x]) => { let y = c; for (let i = 0; i < x; i++) y += k; return y; }, anomaly: ([d, k, c]) => 'Site ' + d.reduce((a, b) => Math.abs(b[1] - k * b[0] - c) > Math.abs(a[1] - k * a[0] - c) ? b : a)[2], choose: x => x,
  choro: v => 'Area ' + Object.keys(v).find(a => v[a] === peel(Object.values(v), 1)), dotmap: ([v]) => v, desire: v => 'Area ' + Object.keys(v).find(a => v[a] === peel(Object.values(v), 1)), flowmap: v => peel(Object.values(v), 1), propmap: v => peel(Object.values(v), 1),
  grid4: ([x, y]) => String(x).split('.')[0] + String(y).split('.')[0], grid6: ([x, y]) => x.toFixed(1).replace('.', '') + y.toFixed(1).replace('.', ''),
  direction: ([a, b, c, d]) => { const s = (d > b + .1 ? 'north' : d < b - .1 ? 'south' : ''), t = (c > a + .1 ? 'east' : c < a - .1 ? 'west' : ''), w = s && t ? s + '-' + t : s || t; return w[0].toUpperCase() + w.slice(1); },
  distance: ([x, y]) => Math.sqrt(x * x + y * y), contour: ([b, s, i]) => { let h = b; while (i--) h += s; return h; }, section: null, steep: s => s ? 'A steep slope' : 'A gentle slope', latlong: ([a, n, b, e]) => `${a}°${n}, ${b}°${e}`,
  gradient: ([a, b, d]) => { let n = 0, up = a; while (up < b) { up++; n++; } let k = 0; while (d >= n) { d -= n; k++; } return k; }, curve: ([c, k]) => { let t = 0; for (let i = 0; i < c; i++) t += k; return t; }, isoline: ([b, s, i]) => { let lo = b; while (i--) lo += s; return `Between ${lo} and ${lo + s}`; },
  dispersion: ([d, i]) => peel(d[i], 1) - peel(d[i], 0), extend: ([k, c, x]) => { let y = c; for (let i = 0; i < x; i++) y += k; return y; },
  'h-bar': ([v, i]) => v[i], 'h-line': ([v, i]) => v[i], 'h-pie': ([a, b, c]) => { let n = 0; while (a + b + n < a + b + c) n++; return n; }, 'h-point': ([x, y]) => [x, y],
  /* the line through the middle: the mean of the lowest and highest gaps, worked out from the crosses, never from the game's slope */
  'h-fit': ([d]) => { const n = d.length, mx = d.reduce((s, p) => s + p[0], 0) / n, my = d.reduce((s, p) => s + p[1], 0) / n, k = d.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / d.reduce((s, p) => s + (p[0] - mx) ** 2, 0); return [my + k * (1 - mx), my + k * (9 - mx)]; }, 'h-shade': null,
  'cf-median': ([d, t]) => up(d, t), 'cf-iqr': ([d, a, b]) => up(d, b) - up(d, a), 'cf-above': ([d, x]) => { const i = d.findIndex(p => p[0] >= x), [a, b] = [d[i - 1], d[i]]; return 40 - (a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])); }, percentile: ([p, n]) => { let k = 0; while (k / n * 100 < p - 1e-9) k++; return k; },
  'ph-land': k => ({ A: 'Cave', B: 'Arch', C: 'Stack', D: 'Stump' }[k]), 'ph-front': w => 'In the ' + w, 'ph-river': u => u ? 'The valley sides are steep' : 'The land is wide and flat', 'ph-dir': v => LONG.direction(v), 'ph-limit': x => x,
  'sk-miss': ([L, i]) => LAB[L[i]], 'sk-add': k => ({ title: 'A title', north: 'A north arrow', labels: 'Labels' }[k]), 'sk-note': x => x, 'sat-lost': ([a, b]) => b.filter(x => !a.includes(x)).length, 'sat-col': ([k, t]) => 'Area ' + 'ABCD'[k.indexOf(t)], 'sat-why': x => x, gis: x => x, datatype: ([t]) => /\d|depth/i.test(t) ? 'Quantitative data' : 'Qualitative data', mislead: ([a, b]) => b - a < 10 ? 'The actual numbers are very small' : ''
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); let bad = 0, n = 0; p.on('pageerror', e => { bad++; console.log('BAD  crash: ' + e.message); });
  await p.setContent('<div id="app"></div><div id="pop" hidden></div>'); for (const f of ['js/maths.js', 'js/core.js', 'js/figs.js', 'content/skills.js']) await p.addScriptTag({ path: path.join(R, f) });
  LAB = await p.evaluate(() => Object.fromEntries(Object.entries(G.fig.SYM).map(([k, v]) => [k, v[0]])));
  const all = await p.evaluate(N => Object.keys(G.SKILL).map(id => { const L = []; for (let i = 1; i <= N; i++) { const q = G.SKILL[id].make(G.rng(i * 7919)), t = [q.stem, q.q, q.hint].concat(...q.steps); L.push({ kind: q.kind, ans: q.ans, tol: q.tol || 0, unit: q.unit, raw: q.raw, m: q.m, opts: q.opts, pics: q.pics, ansText: q.ansText, wrong: q.wrong || [], end: q.steps[q.steps.length - 1][2], odd: t.filter(x => typeof x !== 'string' || !x || /undefined|NaN|null|\d\.\d{4}/.test(x)), nan: /NaN|undefined|Infinity/.test(q.fig || ''), words: (q.stem + ' ' + q.q).split(/\s+/).length }); } return { id, L }; }), N);
  for (const { id, L } of all) {
    const w = new Set(), say = t => w.add(t); if (!(id in LONG)) say('no second method');
    for (const q of L) { n++;
      if (q.odd.length) say('odd words: ' + q.odd[0]); if (q.nan) say('the picture has a broken number'); if (q.words > 45) say(`${q.words} words before the answer`); if (!q.m) say('no marks');
      if (Array.isArray(q.ans)) { const v = LONG[id](q.raw); if (v.some((x, i) => Math.abs(x - q.ans[i]) > 1.2)) say(`game says ${q.ans}, second way says ${v}`); }
      else if (q.kind === 'num') { if (!q.unit) say('no unit'); const v = LONG[id] && LONG[id](q.raw); if (!(Math.abs(v - q.ans) <= .06)) say(`game says ${q.ans}, second way says ${v}: ${JSON.stringify(q.raw)}`); q.wrong.forEach(x => { if (Math.abs(x[0] - q.ans) <= q.tol) say(`a "wrong" answer would be marked right: ${x[0]}`); }); if (!q.end.replace(/,/g, '').includes(String(q.ans))) say(`the lesson ends on "${q.end}", answer is ${q.ans}`); }
      else { const ok = q.opts.filter(o => o[2]), t = q.opts.map(o => o[0]); if (ok.length !== 1 || new Set(t).size !== t.length || t.length < 3) say('not exactly one right answer, or two the same: ' + (q.pics ? '' : t)); if (ok[0] && ok[0][0] !== q.ansText) say('right answer not marked'); if (q.opts.some(o => !o[2] && !o[1])) say('a wrong answer has no reason'); if (LONG[id]) { const v = LONG[id](q.raw); if (v !== q.ansText) say(`game says ${q.ansText}, second way says ${v}`); } }
    }
    bad += w.size; console.log((w.size ? 'BAD  ' : 'ok   ') + id + (w.size ? '\n       ' + Array.from(w).slice(0, 4).join('\n       ') : ''));
  }
  console.log(`${all.length} kinds of question, ${n} versions checked. ${bad ? bad + ' problems' : 'All good'}`); await b.close(); process.exit(bad ? 1 : 0);
})();
