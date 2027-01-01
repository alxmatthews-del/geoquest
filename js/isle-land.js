/* My island: the land and the water. Nothing here draws anything, so the tests can run it without a screen.
   Lengths are in squares. Heights use the same unit. Sea level is 0. All the numbers are made up for the game. */
(function () {
  const G = (typeof window !== 'undefined' ? window : globalThis).G = (typeof window !== 'undefined' ? window : globalThis).G || {};
  const L = G.land = {}, W = L.W = 42, C = L.C = 3, N = L.N = W * C, V = N + 1, F = L.F = W / 36; /* 42 squares across, each cut into 3 by 3. The shape was drawn 36 across, so places are multiplied by F */
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  L.clamp = clamp; L.mix = mix; L.ss = ss;
  const hash = L.hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const noise = L.noise = (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v); return mix(mix(hash(a, b), hash(a + 1, b), p), mix(hash(a, b + 1), hash(a + 1, b + 1), p), q); };

  /* ---------------- the river, from the hills to the sea ----------------
     x, z, height of the bank, half the width of the channel, depth of the channel, half the width of the flat valley floor */
  const TOP = [[25.2, 5.2, 4.5, .36, .3, .3], [24.2, 7.6, 3.95, .4, .32, .3], [22.7, 9.3, 3.5, .44, .34, .4]];
  const FALL = [[[21.9, 10.3, 3.3, .46, .34, .4], [21.35, 11.1, 2.15, .55, .42, .5]], [[22.5, 9.5, 3.45, .46, .34, .4], [22.0, 10.3, 2.3, .55, .42, .35], [21.4, 11.1, 2.1, .5, .4, .35]]];
  const MID = [[20, 12.9, 1.78, .46, .4, .7], [18.2, 14.5, 1.42, .48, .42, 1.6], [16.4, 15.6, 1.2, .5, .44, 3], [14.3, 17.2, 1.08, .52, .46, 4]];
  const LOOP = [[11.2, 16.9, 1.02, .53, .46, 4], [8.9, 18.7, .98, .54, .46, 3.6], [9.5, 21.3, .94, .54, .46, 3.6], [12.1, 21.7, .9, .55, .46, 4], [14.2, 20, .87, .55, .46, 4.4]], CUT = [[14.9, 18.6, 1, .55, .46, 4.4]];
  const LOW = [[16.9, 19.5, .84, .56, .46, 4.6], [19.5, 20.9, .78, .58, .46, 4.6], [19.9, 23.5, .7, .6, .46, 4.6], [17.5, 25.2, .62, .64, .46, 4.6], [14.9, 26.1, .54, .72, .46, 4.4], [13.3, 28, .44, .95, .44, 4], [12.9, 30, .32, 1.2, .42, 3.4], [12.6, 32.2, .2, 1.7, .5, 3], [12.4, 35, .1, 2.2, .8, 3]];
  const STREAM = [[9.6, 11.6, 2.6, .24, .2, .2], [11.2, 13, 1.9, .26, .22, .4], [12.7, 14.3, 1.45, .28, .22, .8], [14.6, 15.1, 1.26, .3, .24, 2], [16.1, 15.5, 1.2, .32, .26, 3]];
  const curve = (Q, step) => { const P = Q.map(p => [p[0] * F, p[1] * F].concat(p.slice(2))); /* a smooth line through the points, cut into equal steps */
    const out = [], K = P[0].length, at = (i, t) => { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], o = []; for (let k = 0; k < K; k++) o.push(k < 2 ? .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t) : mix(b[k], c[k], t)); return o; };
    let acc = 0, last = P[0]; out.push(P[0].slice()); for (let i = 0; i < P.length - 1; i++) for (let j = 1; j <= 60; j++) { const q = at(i, j / 60); acc += Math.hypot(q[0] - last[0], q[1] - last[1]); last = q; if (acc >= step) { acc -= step; out.push(q); } } return out;
  };
  const STEP = L.STEP = .25;
  const near = (R, x, z) => { let b = 1e9, j = 0; for (let i = 0; i < R.length; i++) { const dx = x - R[i][0], dz = z - R[i][1], d = dx * dx + dz * dz; if (d < b) { b = d; j = i; } } return [Math.sqrt(b), j]; };
  /* the closest piece of river, and the closest piece of another bend. w: how much the other bend counts. This keeps the land smooth between two bends */
  const two = L.two = (R, x, z) => { let b = 1e9, j = 0; const n = R.length; for (let i = 0; i < n; i++) { const dx = x - R[i][0], dz = z - R[i][1], d = dx * dx + dz * dz; if (d < b) { b = d; j = i; } } let b2 = 1e9, j2 = j; for (let i = 0; i < n; i++) { if (Math.abs(i - j) < 26) continue; const dx = x - R[i][0], dz = z - R[i][1], d = dx * dx + dz * dz; if (d < b2) { b2 = d; j2 = i; } } const w = b2 > 400 ? 0 : b * b * b / (b * b * b + b2 * b2 * b2 + 1e-9); return [Math.sqrt(b), j, j2, w]; };
  /* the height of the bank and the width of the valley floor near here, averaged so the hills are smooth */
  const soft = (R, x, z) => { let a = 0, b = 0, w = 0; for (let i = 0; i < R.length; i++) { const dx = x - R[i][0], dz = z - R[i][1], d = dx * dx + dz * dz + .02, q = 1 / (d * d * d); a += R[i][2] * q; b += R[i][5] * q; w += q; } return [a / w, b / w]; };
  const bump = (x, z, a, b, r, h, p) => { const d = Math.hypot(x - a, z - b) / r; return d >= 1 ? 0 : h * Math.pow(1 - d, p || 1.5); };
  /* how far inside the coast a place is, in squares. Below 0 is sea */
  const inland = L.inland = (X, Z) => { const x = X / F, z = Z / F; const a = Math.atan2(z - 17.3, x - 18), r = Math.pow(Math.pow(Math.abs(x - 18) / 16, 2.7) + Math.pow(Math.abs(z - 17.3) / 15.2, 2.7), 1 / 2.7); return (1 - r) * 15 + (noise(a * 2.2 + 9, 3) - .5) * 2.2 + (noise(x * .55, z * .55) - .5) * .8 - bump(x, z, 21, 31.5, 5, 1.6, 1) - bump(x, z, 12.7, 33, 5, 2.2, 1); };
  /* the dry side: behind the hills, away from the wet wind */
  const dryness = L.dryness = (X, Z) => dry0(X / F, Z / F), dry0 = (x, z) => ss(25, 27.5, x + (noise(z * .4, 7) - .5) * 2.4) * ss(7.5, 10, z) * (1 - ss(22, 24.5, z));
  const beach = (x, z) => ss(14.2, 16, x) * (1 - ss(23.2, 25, x)) * ss(24, 27, z);
  const wild = (X, Z) => {
    const e = inland(X, Z), dry = dryness(X, Z), x = X / F, z = Z / F, b = beach(x, z) * ss(-5, -2.5, e); if (e < 0) return Math.max(-1.3, mix(-.35, -.12, b) + e * mix(.5, .16, b));
    let h = mix(.5, .12, b) + Math.min(e, 6) * mix(.07, .1, b);
    h += bump(x, z, 8.3, 7.4, 8.2, 8.6, 1.75) + bump(x, z, 17.5, 4.8, 6.5, 3.4, 1.3) + bump(x, z, 25.6, 6, 7.5, 5.6, 1.35) + bump(x, z, 29.6, 10.6, 5, 2.3, 1.4) + bump(x, z, 23.6, 13.2, 5, 1.5, 1.2) + bump(x, z, 4.6, 16, 5, 1.1, 1.2) + bump(x, z, 28, 27.5, 6, 1.9, .8);
    const c = Math.hypot(x - 8.3, z - 7.4); if (c < 1.15) h = Math.min(h, 6.55 - (1.15 - c) * 1.3); /* the crater */
    h += dry * Math.sin(x * 1.5 + z * .6 + noise(x * .5, z * .5) * 4) * .11; return h * Math.min(1, .25 + e * mix(1.3, .5, b)) + (noise(x * .9, z * .9) - .5) * mix(.16, .04, b) * Math.min(1, e);
  };

  /* fx: what the rounds have changed. fall: the waterfall has moved back. oxbow: the bend was cut off. stream: the second stream runs. levee: raised banks */
  L.build = function (fx) {
    fx = fx || {}; const M = { fx, W, C, N }, R = M.R = curve(TOP.concat(FALL[fx.fall ? 1 : 0], MID, fx.oxbow ? CUT : LOOP, LOW), STEP), n = R.length, S = M.S = curve(STREAM, STEP);
    const old = M.old = fx.oxbow ? curve([[13.6, 17.2, 1.03, .1, .1, 1]].concat(LOOP.map(p => [p[0], p[1], 1.0, .6, .42, 2]), [[14.1, 20.1, .98, .1, .1, 1]]), STEP) : null;
    /* direction of the river at each step */
    M.T = R.map((p, i) => { const a = R[Math.max(0, i - 1)], b = R[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
    const H = M.h = new Float32Array(V * V), I = M.i = new Int16Array(V * V), I2 = M.i2 = new Int16Array(V * V), W2 = M.w2 = new Float32Array(V * V), D = M.d = new Float32Array(V * V), SD = M.sd = new Float32Array(V * V), OD = M.od = new Float32Array(V * V).fill(99), ED = M.edge = new Float32Array(V * V);
    for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) {
      const x = i / C, z = j / C, k = j * V + i, [d, s, s0, w2] = two(R, x, z), p = R[s], [bank, flat] = soft(R, x, z), e = inland(x, z); let h = wild(x, z); I[k] = s; I2[k] = s0; W2[k] = w2; D[k] = d;
      const steep = mix(5.5, 2.3, ss(1.45, 1.9, bank)), fl = bank + d * mix(.042, .1, ss(1.7, 2.2, bank)) + (noise(x * 1.3, z * 1.3) - .5) * .05, t = ss(flat, flat + steep, d); if (e > -1.5 || d < 3) h = mix(fl, Math.max(h, e > 1 ? fl + (d - flat) * .085 : h), Math.max(t, e < .6 ? ss(.6, -.6, e) : 0));
      h += 1.15 * ss(.75, 1.75, d) * (1 - ss(3.2, 6.5, d)) * ss(1.42, 1.6, bank) * (1 - ss(2.1, 2.3, bank)); /* the gorge below the waterfall */
      if (fx.levee && p[2] < 1.1 && p[2] > .42) h += .13 * ss(p[3] + .1, p[3] + .5, d) * (1 - ss(p[3] + .7, p[3] + 1.3, d));
      h -= p[4] * (1 - ss(p[3] * .6, p[3] + .3, d)) * (s > n - 14 ? 1.2 : 1);
      const [e2, s2] = near(S, x, z), q = S[s2]; SD[k] = e2; if (d > p[3] + .2) { h = mix(Math.min(h, q[2] + e2 * .25), h, ss(.3, 1.6, e2)); h -= q[4] * (1 - ss(q[3] * .5, q[3] + .3, e2)); }
      if (old) { const [o, s3] = near(old, x, z); OD[k] = o; if (d > p[3] + .3) { const q = old[s3], n = old.length; h = mix(h, Math.min(h, .6), ss(0, 1, (Math.min(s3, n - 1 - s3) - 3) / 5) * (1 - ss(q[3] * .5, q[3] + .35, o))); } }
      ED[k] = Math.min(d - p[3], e2 - q[3] + .05, old ? OD[k] - .5 : 9); H[k] = h;
    }
    /* which way water runs off each small square, and where it joins the river */
    const cell = M.cell = new Float32Array(N * N), to = M.to = new Int32Array(N * N).fill(-1), E = M.join = new Int16Array(N * N).fill(-1), at = M.at = new Int16Array(N * N), cd = M.cd = new Float32Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * V + i; cell[j * N + i] = (H[a] + H[a + 1] + H[a + V] + H[a + V + 1]) / 4; const [d, s] = near(R, (i + .5) / C, (j + .5) / C); at[j * N + i] = s; cd[j * N + i] = d; }
    const ord = M.ord = Array.from({ length: N * N }, (_, k) => k).filter(k => cell[k] > .02).sort((a, b) => cell[a] - cell[b]);
    ord.forEach(k => {
      const i = k % N, j = (k / N) | 0; if (cd[k] < R[at[k]][3] + .35) { E[k] = at[k]; return; } let best = -1, drop = 0;
      for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { if (!p && !q) continue; const a = i + p, b = j + q; if (a < 0 || b < 0 || a >= N || b >= N) continue; const g = (cell[k] - cell[b * N + a]) / Math.hypot(p, q); if (g > drop) { drop = g; best = b * N + a; } }
      if (best < 0) { if (cd[k] < 5) E[k] = at[k]; } else { to[k] = best; E[k] = cell[best] > .02 ? E[best] : -1; }
    });
    /* height of the ground anywhere */
    M.gauge = near(R, 16.9 * F, 19.5 * F)[1]; const Q = M.diag = new Uint8Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * V + i; Q[j * N + i] = Math.abs(H[k + 1] - H[k + V]) > Math.abs(H[k] - H[k + V + 1]) + .004 ? 1 : 0; }
    /* each small square is folded along its flatter corner line, so slopes look smooth */
    M.y = (x, z) => { const a = clamp(x * C, 0, N - .001), b = clamp(z * C, 0, N - .001), i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * V + i, h0 = H[k], h1 = H[k + 1], h2 = H[k + V], h3 = H[k + V + 1]; if (Q[j * N + i]) return u > v ? h0 + (h1 - h0) * u + (h3 - h1) * v : h0 + (h3 - h2) * u + (h2 - h0) * v; return u + v < 1 ? h0 + (h1 - h0) * u + (h2 - h0) * v : h3 + (h2 - h3) * (1 - u) + (h1 - h3) * (1 - v); };
    /* the second stream: its water sits just below the lower of its two banks, and always runs downhill */
    { let top = 99; const ys = S.map((q, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, w = q[3] + .3; const c = M.y(q[0], q[1]), e = [1, -1].map(k => M.y(q[0] + nx * w * k, q[1] + nz * w * k) - .03).filter(y => i < S.length - 8 || y > c + .04); return Math.min(c + q[4] * .7, ...e); }); S.forEach((q, i) => { top = Math.min(top, (ys[Math.max(0, i - 1)] + ys[i] * 2 + ys[Math.min(ys.length - 1, i + 1)]) / 4); q[2] = Math.max(top, i > S.length - 4 ? R[near(R, q[0], q[1])[1]][2] - .3 : -9) + q[4] * .4; }); }
    M.near = (x, z) => near(R, x, z); M.vi = (x, z) => clamp(Math.round(z * C), 0, N) * V + clamp(Math.round(x * C), 0, N); M.ci = (x, z) => clamp((z * C) | 0, 0, N - 1) * N + clamp((x * C) | 0, 0, N - 1);
    /* a value that changes along the river, read at any place on the land */
    M.read = (x, z, f) => { const [, a, b, w] = two(R, x, z); return mix(f(a), f(b), w); }; M.up = (x, z) => M.y(x, z) - M.read(x, z, s => R[s][2]); M.side = (x, z, s) => { const t = M.T[s], p = R[s]; return t[0] * (z - p[1]) - t[1] * (x - p[0]) > 0 ? 1 : -1; };
    /* for drawing the water: how much like the sea each corner is, and the highest the water could ever get there */
    const sea = M.sea = new Float32Array(V * V), topW = M.top = new Float32Array(V * V); for (let k = 0; k < V * V; k++) { const x = k % V / C, z = ((k / V) | 0) / C, s = I[k], e = inland(x, z), p = R[s], r = D[k] < p[3] + 1.2; sea[k] = r ? ss(n - 34, n - 10, s) : ss(1.2, .2, e); topW[k] = Math.max(e < 1.6 || s > n - 30 ? .1 : -9, D[k] < 9 ? p[2] + 1 : D[k] < p[3] + 3 ? p[2] + 1.3 : -9, fx.stream && SD[k] < 1 ? S[near(S, x, z)[1]][2] : -9, OD[k] < 1.4 ? 1 : -9); }
    /* wild trees, always in the same places */
    const TR = M.trees = []; for (let z = 1; z < W - 1; z++) for (let x = 1; x < W - 1; x++) {
      const cx = x + .5, cz = z + .5, [d, s] = near(R, cx, cz), y = M.y(cx, cz), e = inland(cx, cz); if (e < .8 || d < R[s][3] + .9 || near(S, cx, cz)[0] < .7 || y > 5.2 || (old && near(old, cx, cz)[0] < 1.1)) continue;
      const dry = dryness(cx, cz), ux = cx / F, uz = cz / F, west = (1 - ss(7, 10.5, ux)) * ss(9.5, 12, uz) * (1 - ss(25, 28, uz)), vol = Math.hypot(ux - 8.3, uz - 7.4) < 2.6, p = vol ? 0 : dry > .5 ? .05 : Math.max(west * .92, .045 + .2 * ss(.62, .8, noise(cx * .35, cz * .35)) * (uz < 27 ? 1 : 0)), r = hash(x + 50, z + 90); if (r > p) continue;
      const m = dry > .5 ? 1 : west > .5 && hash(x, z + 5) < .8 ? 2 : 1; for (let q = 0; q < m; q++) { const a = cx + (hash(x + q * 9, z) - .5) * .8, b = cz + (hash(x, z + q * 9) - .5) * .8; TR.push({ t: z * W + x, x: a, z: b, y: M.y(a, b), s: .75 + hash(x + q, z + 31) * .5, k: dry > .5 ? 'scrub' : y > 2.2 || (west > .5 && hash(x + q, z * 3) < .5) ? 'pine' : 'oak' }); }
    }
    return M;
  };

  /* ---------------- what each piece of land does with the rain ---------------- */
  const SUR = L.SUR = { grass: 0, trees: 1, field: 2, bare: 3, hard: 4, wet: 5, rock: 6 };
  const RUN = [.5, .14, .6, .85, .97, .06, .7], FAST = [1.7, .7, 1.9, 3.2, 9, .6, 3];
  /* things: [{ sur, x, z, r }] circles of land changed by what I built. cut: squares where trees were cut down */
  L.surface = function (M, things, cut) {
    const s = new Uint8Array(N * N), T = new Uint8Array(W * W); M.trees.forEach(t => { if (t.k !== 'scrub') T[t.t] = 1; }); (cut || []).forEach(t => { T[t] = 2; });
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const t = T[((j / C) | 0) * W + ((i / C) | 0)], k = j * N + i; s[k] = t === 1 ? 1 : t === 2 ? 3 : M.cell[k] > 4.4 || dryness((i + .5) / C, (j + .5) / C) > .5 ? 6 : 0; }
    const put = (o, v) => { const r = o.r; for (let j = Math.max(0, Math.floor((o.z - r) * C)); j < Math.min(N, (o.z + r) * C); j++) for (let i = Math.max(0, Math.floor((o.x - r) * C)); i < Math.min(N, (o.x + r) * C); i++) if (Math.hypot((i + .5) / C - o.x, (j + .5) / C - o.z) < r) s[j * N + i] = v; };
    (cut || []).forEach(t => put({ x: t % W + .5, z: ((t / W) | 0) + .5, r: 1.3 }, 3)); ['field', 'wet', 'trees', 'hard'].forEach(k => things.filter(o => o.sur === k).forEach(o => put(o, SUR[k]))); return s;
  };

  /* ---------------- storms ---------------- hour by hour, in millimetres, on the island */
  const STORM = L.STORM = { sun: [], cloud: [], rain: [2, 4, 5, 3, 1], storm: [3, 7, 12, 14, 9, 4, 2], big: [4, 9, 15, 19, 15, 9, 5, 2] };
  const DT = .2, HOURS = L.HOURS = 42;
  /* o: { sur, walls: [{ s, side, len, up, top }], wet: [step numbers of wetlands], dam: step or null }. Gives the height of the river at every step, all through the storm */
  /* how high this much extra water stands once the river is over its banks. The valley floor is nearly flat, so the water widens as it rises */
  const SEEP = .8, KEEP = [.05, .045], RISE = .3, spread = (v, w, f) => { if (f < .01) return v / w; const v0 = w * RISE + f * RISE / 2; return v > v0 ? RISE + (v - v0) / (w + f) : (Math.sqrt(w * w + 2 * f * v / RISE) - w) * RISE / f; };
  L.storm = function (M, rain, o) {
    const R = M.R, n = R.length, PER = 4, m = Math.ceil(n / PER), sur = o.sur, NT = Math.round(HOURS / DT), lat = new Float32Array(m * (NT + 1)), time = new Float32Array(N * N);
    for (const k of M.ord) { if (M.join[k] < 0) continue; const s = sur[k], t = M.to[k]; time[k] = (t >= 0 ? time[t] + 1 / C / FAST[s] * (M.cell[k] - M.cell[t] > .12 ? .6 : 1) : 0); }
    /* each hour of rain on each small square arrives at the river later, a bit spread out */
    for (const k of M.ord) { const e = M.join[k]; if (e < 0) continue; const r = (e / PER) | 0, c = RUN[sur[k]]; for (let h = 0; h < rain.length; h++) { const a = Math.round((h + time[k] * 1.15 + .4) / DT), sp = 5 + ((time[k] * .5 / DT) | 0), q = rain[h] * c / C / C / sp; for (let u = 0; u < sp; u++) if (a + u <= NT) lat[r * (NT + 1) + a + u] += q; if (c < .5) { /* under trees and in wetland, rain soaks in and seeps out hours later */ const q2 = rain[h] * (.5 - c) * SEEP / C / C / 30, a2 = a + Math.round(4 / DT); for (let u = 0; u < 30; u++) if (a2 + u <= NT) lat[r * (NT + 1) + a2 + u] += q2; } } }
    const cw = [], dep = [], fp = [], kq = [], S = new Float32Array(m), base = [], y = new Float32Array(m), walls = o.walls || [], UNIT = .00042;
    for (let i = 0; i < m; i++) { const p = R[Math.min(n - 1, i * PER + 2)], a = R[Math.min(n - 1, i * PER)], b = R[Math.min(n - 1, i * PER + PER)], sl = clamp((a[2] - b[2]) / (PER * STEP), .03, .5); cw.push(p[3] * 2); dep.push(p[4]);
      let f = 0; [1, -1].forEach(sd => { const w = walls.some(w => w.up && w.side === sd && Math.abs(w.s - (i * PER + 2)) <= w.len / 2); f += w ? 0 : p[5] * .8; }); (o.wet || []).forEach(s => { if (Math.abs(s - i * PER) < 7) f += 4; }); fp.push(f); kq.push(Math.sqrt(sl) * 30); base.push(p[4] * .5); }
    /* Q is the extra flow on top of a dry day. Each piece of river holds some water back: more where the flood plain is wide and free. A wall takes that room away, so more goes on downstream */
    const hold = o.dam === null || o.dam === undefined ? -1 : (o.dam / PER) | 0, q0 = new Float32Array(m), full = new Float32Array(m), keep = new Float32Array(m), slow = new Float32Array(m), lev = [], gauge = [], step = 2, sub = 4, dt = DT / sub, gi = Math.min(m - 1, M.gauge / PER | 0); let lake = 0, lakeMax = 0;
    for (let i = 0; i < m; i++) { q0[i] = kq[i] * cw[i] * Math.pow(base[i], 1.67); full[i] = kq[i] * cw[i] * Math.pow(dep[i], 1.67); keep[i] = Math.max(dt * 1.3, KEEP[0] + KEEP[1] * fp[i]); y[i] = base[i]; }
    const high = (i, Q) => { const q = q0[i] + Q; return q <= full[i] ? Math.pow(q / kq[i] / cw[i], .6) : dep[i] + spread((q - full[i]) / (kq[i] * Math.pow(dep[i], .67) * .6), cw[i], fp[i]); };
    for (let t = 0; t <= NT; t++) {
      let g = 0; for (let u = 0; u < sub; u++) { let up = 0; for (let i = 0; i < m; i++) { const r = lat[i * (NT + 1) + t] * UNIT * 10 / DT; slow[i] += (r * .35 - slow[i] / 6) * dt; const into = up + r * .65 + slow[i] / 6;
        if (i === hold) { lake += into * dt; const give = Math.min(lake / dt, lake > 60 ? 99 : Math.min(full[i] * .35, lake / 5)); lake -= give * dt; lakeMax = Math.max(lakeMax, lake); up = give; } else { S[i] += into * dt; const q = S[i] / keep[i]; S[i] -= q * dt; up = q; } y[i] = up; if (i === gi) g = up + q0[i]; } }
      if (t % step === 0) { lev.push(Float32Array.from(y, (q, i) => high(i, q))); gauge.push(g); }
    }
    return { lev, gauge, m, PER, hours: HOURS, lake: lakeMax, base: Float32Array.from(base), dt: DT * step };
  };
  /* water height at one step of the river. f: frame number */
  L.levelAt = (M, r, f, s) => { const a = clamp((s - 2) / r.PER, 0, r.m - 1.001), i = a | 0, u = a - i, y = r.lev[f], p = M.R[s]; return p[2] - p[4] + mix(y[i], y[Math.min(r.m - 1, i + 1)], u); };
  L.calm = (M, s) => { const p = M.R[s]; return p[2] - p[4] * .5; };
  L.peak = (M, r) => { const n = M.R.length, o = new Float32Array(n).fill(-9), w = new Int16Array(n); for (let f = 0; f < r.lev.length; f++) for (let s = 0; s < n; s++) { const v = L.levelAt(M, r, f, s); if (v > o[s]) { o[s] = v; w[s] = f; } } return { y: o, f: w }; };
  /* is this place behind a wall that is still higher than the water? */
  L.walled = (M, walls, x, z, lvl) => { const [, s] = near(M.R, x, z), sd = M.side(x, z, s); return walls.find(w => w.up && w.side === sd && Math.abs(w.s - s) <= w.len / 2 && M.R[s][2] + w.top > lvl) || null; };
  if (typeof module !== 'undefined') module.exports = G;
})();
