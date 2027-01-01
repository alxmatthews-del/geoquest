/* Checks every other GeoQuest question: each sum is worked out a second way, each choice has one right answer,
   the numbers needed are on the screen, every full answer gets full marks, and no answer gives itself away by its length.
   Run: node tests/sums.js */
const { chromium } = require('playwright'), path = require('path'), N = +process.argv[2] || 200;
/* the second way: count up slowly, never the game's own working */
const pct = (p, t) => { let n = 0; while (n * t / 1000 < p - 1e-7) n++; const a = Math.abs((n - 1) * t / 1000 - p), b = Math.abs(n * t / 1000 - p); return (a < b - 1e-9 ? n - 1 : n) / 10; };
const times = (a, k) => { let s = 0; for (let i = 0; i < k; i++) s += a; return s; }, fits = (t, a) => { let n = 0; while (t >= a - 1e-9) { t -= a; n++; } return n; };
const chg = o => pct(Math.abs(o.b - o.a), o.a), shr = o => pct(o.a, o.tot), mid = a => { const s = a.slice().sort((x, y) => x - y), h = s.length / 2; return s.length % 2 ? s[h - .5] : (s[h - 1] + s[h]) / 2; };
const SUM = {
  't-rate': o => times(o.s / 100, o.y), 't-quakes': shr, 'e-trees': chg, 'r-rain': a => a.reduce((x, y) => x > y ? x : y) - a.reduce((x, y) => x < y ? x : y), 'r-loss': chg, 'd-range': o => { let k = 0; while (o.n + k < o.d) k++; return k; },
  'c-rate': o => pct(o.d, o.y) / 100, 'c-cost': o => times(o.c, o.w) / 1e6, 'v-lagn': o => o.q - o.p, 'v-vel': o => pct(o.d, o.t) / 100, 'v-area': o => o.v * o.d * o.w, 'v-homes': shr, 'f-median': mid, 'f-pct': o => pct(o.a, o.n),
  'u-grow': chg, 'u-ni': o => times(o.b, o.pop * 1000) - times(o.d, o.pop * 1000), 'u-favpc': shr, 'u-water': o => o.n * o.b / 100 - o.n * o.a / 100, 'u-air': chg, 'u-dens': o => fits(o.pop, o.k), 'u-trips': o => 100 - (100 - o.a - o.b - o.c), 'u-cars': o => fits(times(o.n / 100, o.p) * 10, Math.round(o.o * 10)),
  'g-gnihead': o => o.tot * 1e9 / (o.pop * 1e6), 'g-mean': L => { const a = L.L; let m = 0; while (a.reduce((s, x) => s + x - m, 0) > 1e-6) m = Math.round((m + .01) * 100) / 100; return m; }, 'g-stay': o => o.c - o.c / 100 * o.p,
  'm-ni': o => { let k = 0; while (o.d + k < o.b) k++; return k; }, 'm-nipc': o => o.b / 10 - o.d / 10, 'n-sect': o => { let k = 0; while (o.a + o.b + k < 100) k++; return k; }, 'n-exp': shr, 'k-bal': o => Math.max(o.e - o.i, o.i - o.e), 'k-jobs': chg, 's-imp': shr, 's-wind': chg,
  'w-person': o => fits(fits(o.tot, 7), o.n) || NaN, 'w-access': o => o.pop - o.pop / 100 * o.p, 'w-tank': o => fits(o.t, o.n * o.l), 'w-leak': shr, 'w-dep': o => o.base * (1 + o.p / 100) - o.s
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); let bad = 0, n = 0; const say = t => { bad++; console.log('BAD  ' + t); }; p.on('pageerror', e => say('crash: ' + e.message));
  await p.goto('file://' + path.join(__dirname, '..', 'index.html'));
  const all = await p.evaluate(N => Object.keys(G.META).filter(id => id.slice(0, 2) !== 's:').map(id => {
    const one = k => { const q = G.question(id, k * 7919), see = [q.stem, q.fig, q.q].map(x => G.plain(x || '').replace(/<[^>]+>/g, ' ')).join(' ');
      return { kind: q.kind, ans: q.ans, tol: q.tol || 0, unit: q.unit, raw: q.raw, see, opts: q.opts, wrong: q.wrong || [], end: q.kind === 'num' ? q.steps[q.steps.length - 1][2] : '', m: q.m, place: q.place,
        full: q.kind === 'w' && !q.own ? (r => r === q.m || (r && r.mk) === q.m)(G.markOf(q, G.ticksOf(q).map(x => x[0]))) : 1, short: q.kind === 'w' && !q.own ? G.tooShort(q, q.a.map(x => x[0]).join(' ')) : 0,
        odd: /undefined|NaN|\[object|null/.test([q.stem, q.q, q.fig || '', q.hint].concat(...(q.steps || []), ...(q.opts || []).map(o => o.slice(0, 2)), ...(q.a || [])).map(String).join(' ')) }; };
    return { id, many: !!G.META[id].many, L: Array.from({ length: G.META[id].many ? N : 1 }, (_, i) => one(i + 1)) }; }), N);
  let mc = 0, longest = 0;
  for (const { id, many, L } of all) {
    const w = new Set(), no = t => w.add(t); if (many && !SUM[id]) no('no second method');
    for (const q of L) { n++; if (q.odd) no('a broken word or number');
      if (q.kind === 'num') {
        const v = SUM[id] ? SUM[id](q.raw) : NaN; if (!(Math.abs(v - q.ans) <= .051)) no(`game says ${q.ans}, second way says ${v}: ${JSON.stringify(q.raw)}`); if (!q.unit) no('no unit');
        q.wrong.forEach(x => { if (Math.abs(x[0] - q.ans) <= q.tol) no('a “wrong” answer would be marked right: ' + x[0]); }); if (!q.end.replace(/,/g, '').includes(String(q.ans))) no(`the lesson ends on “${q.end}”, the answer is ${q.ans}`);
      } else if (q.kind === 'mc') { const ok = q.opts.filter(o => o[2]), t = q.opts.map(o => o[0]); if (ok.length !== 1 || new Set(t).size !== t.length || t.length < 3) no('not exactly one right answer, or two the same'); if (q.opts.some(o => !o[2] && !o[1])) no('a wrong answer has no reason');
        const r = ok[0][0].length, x = Math.max(...q.opts.filter(o => !o[2]).map(o => o[0].length)); mc++; if (r > x) longest++; if (r > x * 2) no('the right answer is twice as long as the others'); }
      else if (q.kind === 'w') { if (!q.full) no('a full answer doesn’t get full marks'); if (q.short) no('the full answer is too short for its marks'); }
    }
    w.forEach(t => say(id + ': ' + t));
  }
  const lost = await p.evaluate(() => { const o = []; G.WHICH.forEach((x, i) => { const W = JSON.stringify(x); if (!G.PLACES[x[1]] || x[3].some(y => !G.PLACES[y[0]])) o.push('Which place ' + i); }); const S = JSON.stringify([G.CARDS, G.PLACES]).match(/\[\[[^\]"]+\]\]/g) || []; S.forEach(s => { const k = s.slice(2, -2).split('|')[0]; if (!G.word(k)) o.push('no meaning for ' + k); });
    for (const t of Object.keys(G.CARDS)) for (const c of G.CARDS[t]) { const k = G.plain(c[1]).replace(/\*\*/g, '').split(/\s+/).length; if (k > 32) o.push(`card “${c[0]}” has ${k} words`); } return o; });
  lost.forEach(say); if (longest / mc > .4) say(`the longest answer is right in ${Math.round(longest / mc * 100)}% of choices`);
  console.log(`${all.length} questions, ${n} versions checked. Longest answer right: ${Math.round(longest / mc * 100)}%. ${bad ? bad + ' problems' : 'All good'}`); await b.close(); process.exit(bad ? 1 : 0);
})();
