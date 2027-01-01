/* My island: the rules. What each building does, what fits where, money, people, scores, storms and why a flood happened.
   Nothing here draws anything, so the tests can run it without a screen. All the numbers are made up for the game. */
(function () {
  const G = (typeof window !== 'undefined' ? window : globalThis).G, L = G.land, T = G.tw = {}, { clamp } = L;
  /* n name, g group, p price, w and d size in squares, st stars needed. lift: how high the floor is above the ground. hurt: a flood does damage */
  const K = T.K = {
    cottage: { n: 'Cottage', g: 'homes', p: 60, w: 1, d: 1, beds: 4, lift: .05, hurt: 1, does: 'A home for 4 people.', but: 'Floods easily on low land.' },
    stilt: { n: 'House on stilts', g: 'homes', p: 130, w: 1, d: 1, beds: 4, lift: .62, hurt: 1, steep: .8, st: 1, does: 'A home for 4. Water can pass under it.', but: 'Costs twice as much as a cottage.' },
    flats: { n: 'Flats', g: 'homes', p: 260, w: 2, d: 2, beds: 16, lift: .05, hurt: 1, sur: 'hard', r: 3.5, st: 3, does: 'Homes for 16 people.', but: 'Concrete makes rain run off fast.' },
    market: { n: 'Market', g: 'jobs', p: 110, w: 2, d: 2, jobs: 5, lift: .05, hurt: 1, sur: 'hard', r: 3.1, does: '5 jobs. People come to shop.', but: 'Concrete makes rain run off fast.' },
    factory: { n: 'Factory', g: 'jobs', p: 240, w: 3, d: 2, jobs: 12, lift: .05, hurt: 1, sur: 'hard', r: 3.9, does: '12 jobs.', but: 'Dirty air and water. Concrete.' },
    sawmill: { n: 'Sawmill', g: 'jobs', p: 90, w: 2, d: 1, jobs: 3, lift: .05, hurt: 1, does: '3 jobs, and £30 a week from wood.', but: 'Cuts down the trees near it.' },
    farm: { n: 'Farm', g: 'food', p: 70, w: 3, d: 2, jobs: 2, food: 12, lift: .03, hurt: 1, sur: 'field', r: 1.9, grow: 1, does: 'Food for 12 people.', but: 'A flood spoils the crop.' },
    orchard: { n: 'Orchard', g: 'food', p: 90, w: 2, d: 2, jobs: 1, food: 6, sur: 'trees', r: 1.6, grow: 1, does: 'Food for 6. Its trees slow the rain.', but: 'Makes less food than a farm.' },
    jetty: { n: 'Fishing jetty', g: 'food', p: 100, w: 1, d: 2, jobs: 2, food: 8, sea: 1, does: 'Food for 8, and a fishing boat.', but: 'Dirty water means fewer fish.' },
    pump: { n: 'Water pump', g: 'power', p: 80, w: 1, d: 1, water: 16, lift: .05, hurt: 1, river: 1, does: 'Clean water for 16 people.', but: 'Stops working if it floods.' },
    solar: { n: 'Solar panels', g: 'power', p: 150, w: 2, d: 1, power: 12, st: 2, does: 'Clean power for 12 people.', but: 'Makes less power in a rainy week.' },
    turbine: { n: 'Wind turbine', g: 'power', p: 210, w: 1, d: 1, power: 24, steep: .8, st: 7, does: 'Clean power for 24 people. High land is windier.', but: 'Some people dislike the view.' },
    wall: { n: 'Flood wall', g: 'guard', p: 160, line: 'bank', len: 22, top: .72, does: 'Keeps water off the land behind it.', but: 'Hides the river. Pushes water downstream.' },
    barrier: { n: 'Flood barriers', g: 'guard', p: 240, line: 'bank', len: 22, top: .68, st: 10, does: 'Go up before a flood, then come down.', but: 'Need a warning station.' },
    station: { n: 'Warning station', g: 'guard', p: 90, w: 1, d: 1, jobs: 1, lift: .05, hurt: 1, st: 4, does: 'Repairs cost half. Shows a flood map.', but: 'Doesn’t stop the water.' },
    dam: { n: 'Dam', g: 'guard', p: 480, line: 'dam', st: 13, does: 'Holds storm water, then lets it out slowly.', but: 'Covers the valley behind it with water.' },
    trees: { n: 'Trees', g: 'nature', p: 20, w: 2, d: 2, sur: 'trees', r: 2.7, grow: 1, steep: 2.2, does: 'Catch rain and slow it down.', but: 'They take up space.' },
    meadow: { n: 'Wild meadow', g: 'nature', p: 30, w: 2, d: 2, sur: 'trees', r: 1.2, grow: 1, steep: 1, does: 'Rain soaks in. Bees visit.', but: 'It doesn’t earn money.' },
    wetland: { n: 'Wetland', g: 'nature', p: 100, w: 3, d: 3, sur: 'wet', r: 2, low: 1, st: 5, does: 'Stores flood water. Birds come.', but: 'You can’t build on that land.' },
    park: { n: 'Park', g: 'fun', p: 70, w: 3, d: 3, steep: .8, does: 'People love it. Rain can soak in.', but: 'Takes up a lot of space.' },
    cafe: { n: 'River café', g: 'fun', p: 110, w: 2, d: 1, jobs: 3, lift: .06, hurt: 1, river: 1, does: '3 jobs, and a place to meet.', but: 'Must be by the river.' },
    view: { n: 'Viewpoint', g: 'fun', p: 60, w: 1, d: 1, jobs: 1, steep: .9, does: 'Visitors pay to see the view.', but: 'Few visitors if nature is poor.' },
    shack: { n: 'Self-built home', g: '', p: 0, w: 1, d: 1, beds: 4, lift: .03, hurt: 1, own: 1, does: 'People built this because there weren’t enough homes.', but: '' }
  };
  T.GROUPS = [['homes', 'Homes'], ['jobs', 'Jobs'], ['food', 'Food'], ['power', 'Power and water'], ['guard', 'Protection'], ['nature', 'Nature'], ['fun', 'Fun']];
  /* clouds cover these until there are enough stars */
  const AREA = T.AREA = { beach: { n: 'The beach', st: 4, at: [20, 29] }, west: { n: 'The west forest', st: 8, at: [5.2, 18] }, desert: { n: 'The desert', st: 12, at: [29, 16] } };
  T.areaOf = (X, Z) => { const x = X / L.F, z = Z / L.F; return z >= 27.4 && x >= 15 ? 'beach' : x < 6.6 && z > 11 ? 'west' : x >= 26.6 && z > 8 && z < 27.4 ? 'desert' : ''; };
  T.fresh = () => ({ v: 1, cash: 200, paid: 0, week: 0, n: 1, b: [], cut: [], stars: {}, fx: {}, goals: {}, free: {}, log: [], tut: 0 });
  T.stars = I => Object.values(I.stars).reduce((a, b) => a + b, 0);
  const open = T.open = (I, x, z) => { const a = T.areaOf(x, z); return !a || T.stars(I) >= AREA[a].st; };
  T.size = (k, r) => { const b = K[k]; return r % 2 ? [b.d, b.w] : [b.w, b.d]; };
  T.mid = b => { if (K[b.k].line) return null; const [w, d] = T.size(b.k, b.r); return [b.x + w / 2, b.z + d / 2]; };
  const walls = T.walls = (I, warned) => I.b.filter(b => K[b.k].line === 'bank').map(b => ({ s: b.s, side: b.sd, len: K[b.k].len, top: K[b.k].top, up: b.k === 'wall' || warned }));
  T.warned = I => I.b.some(b => b.k === 'station' && !b.f); T.dam = I => { const d = I.b.find(b => b.k === 'dam'); return d ? d.s : null; };
  T.lake = (M, s) => M.R[s][2] - M.R[s][4] + 1.15;
  const things = T.things = (I, no) => I.b.filter(b => K[b.k].sur && !(no && no(b))).map(b => { const [x, z] = T.mid(b); return { sur: K[b.k].sur, x, z, r: K[b.k].r }; });
  const opts = (I, M, no, cut, wl) => ({ sur: L.surface(M, things(I, no), cut || I.cut), walls: wl || walls(I, T.warned(I)), wet: I.b.filter(b => b.k === 'wetland').map(b => M.near(...T.mid(b))[1]), dam: T.dam(I) });

  /* ---------------- does it fit here? ---------------- */
  T.fit = function (I, M, k, o, skip) {
    const B = K[k], no = why => ({ ok: 0, why }); let price = I.free[k] ? 0 : B.p;
    if (B.line) {
      const s = o.s, R = M.R[s]; if (s < 6 || s > M.R.length - 24) return no('Too close to the sea'); if (!open(I, R[0], R[1])) return no('Under the clouds');
      if (B.line === 'dam') { if (I.b.some(b => b.k === 'dam' && b.i !== skip)) return no('You already have a dam'); if (R[5] > 1.3 || R[2] > 1.95 || R[2] < 1.62 || (M.R[s - 3][2] - R[2]) > .5) return no('Needs a narrow valley'); const top = T.lake(M, s); if (I.b.some(b => { const m = T.mid(b); if (!m || b.i === skip) return false; const [d, q] = M.near(...m); return d < 5 && q <= s + 2 && M.y(...m) < top + .1; })) return no('Buildings are in the way'); return { ok: 1, price, about: ['A narrow, steep valley.', 'The land behind it will be covered with water.'] }; }
      if (R[5] < 1.5) return no('Needs flat land by the river'); if (I.b.some(b => K[b.k].line === 'bank' && b.i !== skip && b.sd === o.sd && Math.abs(b.s - s) < 12)) return no('Something is here'); const n = I.b.filter(b => { const m = T.mid(b); if (!m) return false; const [d, q] = M.near(...m); return d < 7 && M.side(...m, q) === o.sd && Math.abs(q - s) <= B.len / 2; }).length;
      return { ok: 1, price, about: [n ? `It will protect ${n} building${n > 1 ? 's' : ''}.` : 'There is nothing behind it yet.', k === 'barrier' && !T.warned(I) ? 'It won’t go up without a warning station.' : 'Water will be pushed downstream.'] };
    }
    const [w, d] = T.size(k, o.r || 0), x = o.x, z = o.z; if (x < 1 || z < 1 || x + w > L.W - 1 || z + d > L.W - 1) return no('Off the island');
    let lo = 99, hi = -99, rd = 99, st = 99, od = 99; for (let j = 0; j <= d * 2; j++) for (let i = 0; i <= w * 2; i++) { const a = x + i / 2, c = z + j / 2, y = M.y(a, c), q = M.vi(a, c), [e, s] = M.near(a, c); lo = Math.min(lo, y); hi = Math.max(hi, y); rd = Math.min(rd, e - M.R[s][3]); st = Math.min(st, M.sd[q]); od = Math.min(od, M.od[q]); }
    const cx = x + w / 2, cz = z + d / 2; if (!open(I, cx, cz)) return no('Under the clouds');
    for (const b of I.b) { if (b.i === skip || K[b.k].line) continue; const [bw, bd] = T.size(b.k, b.r); if (x < b.x + bw && b.x < x + w && z < b.z + bd && b.z < z + d) return no('Something is here'); }
    if (B.sea) { let wet = 0, dry = 0; for (let j = 0; j <= d * 2; j++) for (let i = 0; i <= w * 2; i++) { const y = M.y(x + i / 2, z + j / 2); if (y < -.05) wet++; else if (y < .5) dry++; else return no('Needs to be by the sea'); } if (!wet || !dry) return no('Needs to be by the sea'); if (rd < .5) return no('In the river'); return { ok: 1, price, trees: [], about: ['On the coast.', 'Boats can reach it.'] }; }
    if (rd < .02) return no('In the river'); if (M.fx.stream && st < .45) return no('In the stream'); if (od < .6) return no('In the lake'); if (lo < .12 || L.inland(cx, cz) < .7) return no('Too close to the sea');
    const [dist, s] = M.near(cx, cz), dm = T.dam(I); if (dm !== null && s <= dm && dist < 6 && lo < T.lake(M, dm) + .05) return no('Under the dam’s lake'); if (hi - lo > (B.steep || (w > 2 ? .8 : w > 1 ? .68 : .5))) return no('Too steep'); const dry = L.dryness(cx, cz) > .5; if (B.grow && dry) return no('Too dry to grow'); if (B.river && rd > 1.3) return no('Needs to be by the river');
    const up = M.up(cx, cz), plain = dist < 7 && up < .36 && M.R[s][5] > 1.4, trees = []; M.trees.forEach(t => { if (t.x > x - .1 && t.x < x + w + .1 && t.z > z - .1 && t.z < z + d + .1 && !I.cut.includes(t.t) && !trees.includes(t.t)) trees.push(t.t); });
    if (B.low && !plain) return no('Needs low land by the river'); const cheap = plain && B.beds && !I.free[k]; if (cheap) price -= 15;
    const about = [plain ? (dist - M.R[s][3] < 2.2 ? 'Very close to the river.' : 'On the flood plain.') : dry ? 'Dry desert land.' : up > 1.4 ? 'High up in the hills.' : dist < 7 ? 'Above the flood plain.' : 'Away from the river.'];
    if (cheap) about.push('Cheap land: £15 off.'); if (plain && B.hurt) about.push(up < .16 ? 'High flood risk.' : 'Some flood risk.'); else if (B.hurt) about.push('Low flood risk.'); if (trees.length) about.push(`${trees.length === 1 ? '1 tree' : trees.length + ' trees'} will be cut down.`); if (k === 'trees' || k === 'meadow') { const j = M.join[M.ci(cx, cz)]; about.push(j < 0 ? 'Rain here runs to the sea, not the river.' : M.R[j][2] > 1.5 ? 'Rain here runs to the river, near its start.' : 'Rain here runs to the river.'); } if (k === 'turbine') about.push(up > 1.4 || M.y(cx, cz) > 2 ? 'Very windy.' : 'Not very windy.');
    return { ok: 1, price, trees, about, plain, up };
  };

  /* ---------------- storms ---------------- */
  const FIRST = ['rain', 'sun', 'storm', 'cloud', 'rain', 'sun', 'big'], calm = ['sun', 'rain', 'cloud', 'sun', 'rain'];
  T.weather = w => w < FIRST.length ? FIRST[w] : (w % 4 === 2 ? (L.hash(w, 77) < .5 ? 'big' : 'storm') : calm[Math.floor(L.hash(w, 31) * calm.length)]);
  T.WX = { sun: 'Sunny', cloud: 'Cloudy', rain: 'Rain', storm: 'Storm', big: 'Big storm' };
  T.run = (I, M, wx, o) => { const r = L.storm(M, L.STORM[wx], o || opts(I, M)); r.peak = L.peak(M, r); return r; };
  /* how deep the water gets at each building. Above 0 means it got in */
  T.depth = (I, M, r, b, wl) => { const B = K[b.k], m = T.mid(b); if (!m || B.sea) return -9; const [d, s] = M.near(...m); if (d > 8) return -9; const y = M.read(m[0], m[1], s => r.peak.y[s]); if (L.walled(M, wl || walls(I, T.warned(I)), m[0], m[1], y)) return -9; return y - M.y(...m) - (B.lift || 0); };
  T.hits = (I, M, r, wl) => I.b.filter(b => K[b.k].hurt && T.depth(I, M, r, b, wl) > .03);
  T.cm = d => Math.max(10, Math.round(d * 20) * 10);

  /* the same storm again with one thing changed. What gets better is the cause */
  T.why = function (I, M, wx, hits) {
    const now = T.run(I, M, wx), out = [], sum = (r, w) => hits.reduce((a, b) => a + Math.max(0, T.depth(I, M, r, b, w)), 0) / hits.length, was = sum(now), test = (id, o, w) => { const r = T.run(I, M, wx, o), less = was - sum(r, w); if (less > .018) out.push({ id, cm: T.cm(less), less }); };
    if (I.b.some(b => K[b.k].sur === 'hard')) test('hard', opts(I, M, b => K[b.k].sur === 'hard')); if (I.cut.length) test('cut', opts(I, M, null, []));
    const wl = walls(I, T.warned(I)); if (wl.some(w => w.up)) { const r = T.run(I, M, wx, opts(I, M, null, null, [])), less = was - sum(r, wl); if (less > .018) out.push({ id: 'wall', cm: T.cm(less), less }); }
    if (!T.warned(I) && I.b.some(b => b.k === 'barrier')) { const w2 = walls(I, true), r = T.run(I, M, wx, opts(I, M, null, null, w2)), less = was - sum(r, w2); if (less > .018) out.push({ id: 'late', cm: T.cm(less), less }); }
    out.sort((a, b) => b.less - a.less); const low = hits.filter(b => { const m = T.mid(b), [d, s] = M.near(...m); return d < 8 && M.up(...m) < .5; }).length; if (low) out.unshift({ id: 'place', n: low }); return out.slice(0, 3);
  };

  /* ---------------- people, money and scores ---------------- */
  const near = (a, b, r) => { const p = T.mid(a), q = T.mid(b); return p && q && Math.hypot(p[0] - q[0], p[1] - q[1]) < r; };
  T.stats = function (I, M, wx) {
    const ok = I.b.filter(b => !b.f), of = k => I.b.filter(b => b.k === k).length, good = k => ok.filter(b => b.k === k).length, add = (k, L) => L.reduce((s, b) => s + (K[b.k][k] || 0), 0), rainy = wx === 'rain' || wx === 'storm' || wx === 'big';
    const people = add('beds', I.b), beds = add('beds', I.b.filter(b => !K[b.k].own)), jobs = add('jobs', ok), water = add('water', ok), food = Math.round(ok.reduce((s, b) => s + (K[b.k].food || 0) * (b.k === 'farm' && T.poor(I, b) ? .5 : b.k === 'jetty' && good('factory') ? .5 : 1), 0)), power = Math.round(ok.reduce((s, b) => s + (b.k === 'solar' ? 12 * (rainy ? .5 : 1) : b.k === 'turbine' ? (M.y(...T.mid(b)) > 2 ? 24 : 14) : 0), 0)), work = Math.min(people, jobs);
    const homes = I.b.filter(b => K[b.k].beds), fac = I.b.filter(b => b.k === 'factory'), S = { people, beds, jobs, water, food, power, work };
    const H = [[50, 'People like living by the river']], t = (n, s) => n && H.push([n, s]); if (people) {
      t(water >= people ? 10 : -6, water >= people ? 'Everyone has clean water' : `Clean water for ${water} of ${people} people`); t(food >= people ? 10 : -6, food >= people ? 'Plenty of food' : `Food for ${food} of ${people} people`); t(jobs >= people / 2 ? 8 : -4, jobs >= people / 2 ? 'Enough jobs' : 'Not enough jobs'); if (power >= people) t(6, 'Everyone has power');
      t(Math.min(16, of('park') * 8), of('park') > 1 ? 'Your parks' : 'Your park'); t(Math.min(10, good('cafe') * 5), 'The river café'); t(Math.min(6, good('market') * 3), 'The market'); t(Math.min(4, of('meadow') * 2), 'Wild meadows'); t(Math.min(4, of('view') * 2), 'The viewpoint'); t(-4 * of('wall'), 'The flood wall hides the river'); t(-2 * of('turbine'), 'Some people dislike the turbine'); t(-6 * homes.filter(h => fac.some(f => near(h, f, 5))).length, 'Factory smoke near homes');
      t(-Math.min(20, 6 * homes.filter(h => h.f).length), 'Muddy homes that need repairs'); t(-5 * of('shack'), 'Families who need a proper home'); if (I.hurt) t(-4, 'Last week’s flood'); }
    else H[0] = [0, 'Nobody lives here yet'];
    const N = [[50, 'The island’s own wildlife']], u = (n, s) => n && N.push([n, s]), trees = of('trees'); u(Math.min(24, trees * 3), 'Trees you planted'); u(of('wetland') * 8, 'Wetland birds'); u(Math.min(9, of('meadow') * 3), 'Wild meadows'); u(of('orchard') * 2, 'Orchards'); u(Math.min(6, of('park') * 2), 'Green parks'); u(Math.min(8, (of('solar') + of('turbine')) * 3), 'Clean power'); u(-12 * of('factory'), 'Factory smoke'); u(-3 * (of('market') + of('flats')), 'Concrete'); u(-Math.min(30, Math.ceil(I.cut.length * .8)), `${I.cut.length} ${I.cut.length === 1 ? 'tree' : 'trees'} cut down`); u(-9 * of('dam'), 'The dam covers a valley'); if (I.soil) u(-6, 'Soil washed into the river');
    const tot = L => clamp(Math.round(L.reduce((s, x) => s + x[0], 0)), 0, 100); S.happy = tot(H); S.nature = tot(N); S.H = H; S.N = N;
    const C = S.C = [], c = (n, s) => Math.round(n) && C.push([Math.round(n), s]); c(work * 3, `${work} ${work === 1 ? 'person' : 'people'} at work`); c(good('farm') * 6 + ok.filter(b => b.k === 'farm' && b.silt).length * 14, ok.some(b => b.silt) ? 'Farms. Flood mud made the soil rich' : 'Farms'); c(good('jetty') * (good('factory') ? 4 : 8), 'Fish'); c(good('view') * (S.nature >= 50 ? 8 : 3), 'Visitors at the viewpoint'); c(ok.filter(b => b.k === 'sawmill' && T.wood(I, M, b).length).length * 30, 'Wood from the sawmill'); if (I.fx.boats) c(8, 'Boats trading up the river'); S.income = C.reduce((s, x) => s + x[0], 0); return S;
  };
  /* bare soil close by makes a field poor */
  T.poor = (I, b) => { const m = T.mid(b); return !!I.soil && I.cut.filter(t => Math.hypot(t % L.W + .5 - m[0], ((t / L.W) | 0) + .5 - m[1]) < 5).length > 2; };
  /* trees a sawmill can still reach */
  T.wood = (I, M, b) => { const m = T.mid(b), s = new Set(); M.trees.forEach(t => { if (t.k !== 'scrub' && !I.cut.includes(t.t) && open(I, t.x, t.z) && Math.hypot(t.x - m[0], t.z - m[1]) < 6) s.add(t.t); }); return Array.from(s).sort((a, c) => Math.hypot(a % L.W - m[0], ((a / L.W) | 0) - m[1]) - Math.hypot(c % L.W - m[0], ((c / L.W) | 0) - m[1])); };
  T.safety = function (I, M) {
    const big = T.run(I, M, 'big'), hit = T.hits(I, M, big), S = [[70, 'A quiet island']], homes = hit.filter(b => K[b.k].beds), rest = hit.length - homes.length, all = I.b.filter(b => K[b.k].beds).length; if (homes.length) S.push([-Math.min(70, homes.length * 14), `${homes.length} ${homes.length === 1 ? 'home' : 'homes'} would flood in a big storm`]); else if (all) S.push([15, 'Every home would stay dry in a big storm']); if (rest) S.push([-Math.min(20, rest * 5), `${rest} other ${rest === 1 ? 'building' : 'buildings'} would flood`]);
    const at = M.gauge, drop = (no, s) => { const r = T.run(I, M, 'big', opts(I, M, no)), d = r.peak.y[at] - big.peak.y[at]; if (Math.abs(d) > .012) S.push([clamp(Math.round(d * 70), -20, 20) || (d > 0 ? 1 : -1), s]); }; if (I.b.some(b => b.k === 'trees' || b.k === 'orchard')) drop(b => K[b.k].sur === 'trees', 'Your trees slow the rain'); if (I.b.some(b => K[b.k].sur === 'hard')) drop(b => K[b.k].sur === 'hard', 'Concrete makes the river rise faster'); if (T.warned(I)) S.push([10, 'People get a flood warning']); if (T.dam(I) !== null) S.push([8, 'The dam holds storm water']);
    return { score: clamp(S.reduce((a, x) => a + x[0], 0), 0, 100), S, hit, big };
  };

  /* ---------------- one week ---------------- gives back what happened, in order */
  T.week = function (I, M) {
    const wx = T.weather(I.week), st = T.stats(I, M, wx), rain = L.STORM[wx].length > 0, r = T.run(I, M, wx), wl = walls(I, T.warned(I)), hits = T.hits(I, M, r, wl), out = { wx, r, wl, hits: hits.map(b => b.i), deep: hits.map(b => T.cm(T.depth(I, M, r, b, wl))), gain: st.income, C: st.C, why: hits.length ? T.why(I, M, wx, hits) : [], over: wl.some(w => w.up && hits.some(b => { const [, s] = M.near(...T.mid(b)); return M.side(...T.mid(b), s) === w.side && Math.abs(w.s - s) <= w.len / 2; })) };
    I.b.forEach(b => { if (b.silt && !hits.includes(b)) delete b.silt; }); I.cash += st.income; hits.forEach(b => { b.f = 1; if (b.k === 'farm') b.silt = 1; }); I.hurt = hits.some(b => K[b.k].beds) ? 1 : 0;
    /* the sawmill cuts 3 squares of trees a week */
    out.cut = []; I.b.filter(b => b.k === 'sawmill' && !b.f).forEach(b => T.wood(I, M, b).slice(0, 3).forEach(t => { I.cut.push(t); out.cut.push(t); }));
    const bare = T.bare(I); I.soil = rain && bare.length > 3 ? 1 : 0; out.soil = I.soil; out.dry = (wx === 'storm' || wx === 'big') && st.people > 0 && !hits.some(b => K[b.k].beds); if (out.dry) { I.dry = (I.dry || 0) + 1; if (wx === 'big') I.dryBig = 1; }
    out.shack = T.settle(I, M); I.week++; I.log.push({ w: I.week, wx, q: Math.round(Math.max(...r.gauge) * 100) / 100, l: T.lag(r, wx), h: hits.length }); if (I.log.length > 12) I.log.shift(); return out;
  };
  T.lag = (r, wx) => { const R = L.STORM[wx]; if (!R.length) return 0; const a = R.indexOf(Math.max(...R)) + .5, g = r.gauge; return Math.max(1, Math.round(g.indexOf(Math.max(...g)) * r.dt - a)); };
  /* cut squares with nothing planted on them */
  T.bare = I => I.cut.filter(t => { const x = t % L.W + .5, z = ((t / L.W) | 0) + .5; return !I.b.some(b => { const m = T.mid(b); if (!m) return false; const [w, d] = T.size(b.k, b.r), e = b.k === 'trees' ? 1.5 : 0; return Math.abs(x - m[0]) < w / 2 + e && Math.abs(z - m[1]) < d / 2 + e; }); });
  /* people who came for work but found no home build their own. When there are enough homes, they move in */
  T.settle = function (I, M) {
    const beds = I.b.reduce((s, b) => s + (K[b.k].own ? 0 : K[b.k].beds || 0), 0), jobs = I.b.reduce((s, b) => s + (K[b.k].jobs || 0), 0), want = clamp(Math.floor((jobs - beds) / 4), 0, 4), have = I.b.filter(b => b.k === 'shack'), o = { add: [], gone: [] };
    for (let n = have.length; n > want; n--) { const b = have[n - 1]; o.gone.push(b.i); I.b.splice(I.b.indexOf(b), 1); }
    const js = I.b.filter(b => K[b.k].jobs && T.mid(b)); for (let n = have.length; n < want && js.length; n++) { const c = T.mid(js[n % js.length]); let best = null, bd = 99; for (let z = 1; z < L.W - 2; z++) for (let x = 1; x < L.W - 2; x++) { const e = Math.hypot(x + .5 - c[0], z + .5 - c[1]); if (e > 7 || e >= bd) continue; const f = T.fit(I, M, 'shack', { x, z, r: 0 }); if (f.ok && !f.trees.length) { bd = e + (f.plain ? 0 : 1.5); best = [x, z]; } } if (best) { const b = { i: I.n++, k: 'shack', x: best[0], z: best[1], r: 0, c: n }; I.b.push(b); o.add.push(b.i); } } return o;
  };
  T.fixCost = (I, b) => Math.round(Math.max(10, K[b.k].p * .2) * (T.warned(I) ? .5 : 1) / 5) * 5;
  T.worth = b => Math.round(K[b.k].p * .8 / 5) * 5;

  /* ---------------- things to aim for, one at a time ---------------- */
  T.GOALS = [
    ['home', 'Build a home', 20, s => s.people > 0], ['water', 'Give everyone clean water', 40, s => s.people > 0 && s.water >= s.people], ['food', 'Grow enough food for everyone', 40, s => s.people > 0 && s.food >= s.people], ['jobs', 'Make 5 jobs', 40, s => s.jobs >= 5], ['round', 'Solve your first problem', 50, (s, I) => Object.keys(I.stars).length > 0],
    ['trees', 'Plant 4 groups of trees in the hills', 60, (s, I, M) => I.b.filter(b => b.k === 'trees' && (j => j >= 0 && M.R[j][2] > 1.05)(M.join[M.ci(...T.mid(b))])).length >= 4], ['dry', 'Get through a storm with every home dry', 100, (s, I) => I.dry > 0], ['p20', 'Have 20 people', 80, s => s.people >= 20], ['happy', 'Happiness of 75', 80, s => s.happy >= 75], ['nature', 'Nature of 75', 80, s => s.nature >= 75], ['r3', 'Solve 4 problems', 100, (s, I) => Object.keys(I.stars).length > 3], ['big', 'Get through a big storm with every home dry', 150, (s, I) => I.dryBig > 0], ['p50', 'Have 50 people', 150, s => s.people >= 50], ['all', 'Solve all 8 problems', 150, (s, I) => Object.keys(I.stars).length > 7]];
  T.goal = I => T.GOALS.find(g => !I.goals[g[0]]);
  T.goals = (I, M, s) => { const got = []; T.GOALS.forEach(g => { if (!I.goals[g[0]] && g[3](s, I, M)) { I.goals[g[0]] = 1; I.cash += g[2]; got.push(g); } }); return got; };
  /* money for revision. It only looks at the revision save. It never changes it */
  T.credit = S => { let n = 0; const P = S.prac && S.prac.log || {}; Object.keys(P).forEach(k => { n += (P[k].tries || []).filter(x => x.ok && !x.h).length * 10; }); const X = S.past && S.past.log || {}; Object.keys(X).forEach(k => { n += Math.round(Math.max(0, ...X[k].map(x => +x.mk || 0))) * 5; }); Object.values(S.facts || {}).forEach(f => { if (f && f.ok >= 1) n += 20; }); Object.values(S.cards || {}).forEach(c => { n += (+c || 0) * 5; }); Object.values(S.draw || {}).forEach(d => { if (d && !d.b) n += 10; }); return n; };
  T.pay = (I, S) => { const c = T.credit(S), d = Math.max(0, c - (I.paid || 0)); if (d) { I.cash += d; I.paid = c; } return d; };
})();
