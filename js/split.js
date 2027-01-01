/* Turns the words of an AQA Geography PDF into single questions, figures and mark scheme rows.
   Nothing from any paper is stored in the game: this only works on PDFs added on this device.
   page = { w, h, L: [{ y, b: [[x, words, width]] }] }, measured from the top left. */
(function () {
  const G = typeof window === 'undefined' ? (globalThis.G = globalThis.G || {}) : window.G;
  G.pdfPage = (tc, view) => {
    const B = [], side = []; tc.items.forEach(i => { if (!i.str.trim()) return; const m = i.transform; if (Math.abs(m[1]) > .01 || Math.abs(m[2]) > .01) return side.push(i.str); B.push({ x: m[4] - view[0], y: view[3] - m[5], s: i.str, w: i.width, z: Math.abs(m[3]) }); });
    /* a small raised 2 or 3 is a power, as in km² */
    B.forEach(b => { if (!/^[23]$/.test(b.s.trim())) return; const a = B.find(q => q.z > b.z * 1.2 && Math.abs(b.x - q.x - q.w) < 2.5 && q.y - b.y > 1.5 && q.y - b.y < 7); if (a) { a.s = a.s.trimEnd() + (b.s.trim() === '2' ? '²' : '³'); b.s = ''; } });
    B.splice(0, B.length, ...B.filter(b => b.s)); B.sort((a, b) => a.y - b.y); const L = []; B.forEach(b => { const r = L[L.length - 1]; if (r && Math.abs(r.y - b.y) < 2.6) r.b.push([b.x, b.s, b.w, b.z]); else L.push({ y: b.y, b: [[b.x, b.s, b.w, b.z]] }); }); L.forEach(r => r.b.sort((a, b) => a[0] - b[0]));
    return { w: view[2] - view[0], h: view[3] - view[1], L, side: side.join(' ') };
  };
  const join = b => b.reduce((s, q, i) => { const p = b[i - 1], gap = p ? q[0] - p[0] - p[2] : 0; return s + (p && gap > 1.6 && !/\s$/.test(s) && !/^\s/.test(q[1]) ? ' ' : '') + q[1]; }, '').replace(/\s+/g, ' ').trim();
  const tidy = s => s.replace(/\s+/g, ' ').replace(/\s+([,.;:?!’”)])/g, '$1').replace(/([‘“(])\s+/g, '$1').trim();
  const rule = b => b.every(q => /^[_\s.…]+$/.test(q[1])), foot = (p, r) => r.y > p.h - 50 || r.y < 55;
  const JUNK = /^(Turn over \d+|Do not write|outside the|box|Turn over\s*[U►]?|[U►]|DO NOT WRITE.*|ANSWER IN THE.*|There are no questions.*|Question \d+ continues.*|Extra space.*|END OF QUESTIONS|Turn over for.*|\d+)$/i;
  /* only the question column: not the "do not write" strip on the right */
  const body = (p, r) => r.b.filter(q => q[0] < 540);

  /* ---------------- which paper is it? ---------------- */
  const MON = { jan: 1, may: 6, jun: 6, oct: 11, nov: 11 };
  G.whichPaper = (pages, name) => {
    const t = pages.slice(0, 2).map(p => p.L.map(r => join(r.b)).join('\n')).join('\n'), all = t + ' ' + name, c = all.match(/8035\s*\/?\s*([123])/) || all.match(/Paper\s+([123])\b/), sample = /sample|specimen|SQP|SMS|SIN/i.test(name) || /specimen|sample (?:assessment|set)/i.test(t), d = t.match(/\b(May|June|October|November)\s+(20\d\d)/i) || name.match(/(JUN|NOV)[A-Z]*[-_ ]?(?:20)?(\d\d)/i);
    const kind = /examiner.s? report|report on the exam/i.test(t) || /\bWRE\b/i.test(name) ? 'report' : /mark scheme/i.test(t) || /-(?:W-)?MS-|SMS/i.test(name) ? 'ms' : /This booklet contains|^.{0,200}Resources for\s*Paper/is.test(t.slice(0, 900)) && !/Time allowed/i.test(t) ? 'pm' : /insert|extract key/i.test(t.slice(0, 1200) + name.replace(/-INS/i, ' insert')) && !/Time allowed/i.test(t) ? 'ins' : /Time allowed/i.test(t) ? 'qp' : '';
    if (!/8035/.test(all) && !/GEOGRAPHY/i.test(t)) return null; if (!/8035/.test(all)) return null;
    let y = 0, m = 0; if (!sample && d) { y = +(d[2].length === 2 ? '20' + d[2] : d[2]); m = y === 2020 || y === 2021 ? 11 : MON[d[1].slice(0, 3).toLowerCase()]; } /* there were no June exams in 2020 or 2021 */
    return { kind, paper: c ? +c[1] : 0, y, m, sample, id: c ? `${sample ? 'sample' : y + '-' + (m === 11 ? '11' : '06')}-${c[1]}` : '' };
  };
  G.paperName = id => { const [y, m, p] = id.startsWith('sample') ? ['', '', id.slice(-1)] : id.split('-'); return y ? `${m === '11' ? 'November' : 'June'} ${y} Paper ${p}` : `Sample Paper ${p}`; };

  /* ---------------- where every question starts ---------------- */
  /* the number is in boxes: 0 1 . 1. Mark schemes write it as 01 . 1 */
  const number = (p, i, max) => { const r = p.L[i], near = p.L.filter(q => Math.abs(q.y - r.y) < 7).flatMap(q => q.b).filter(q => q[0] < max && /^[\d\s.]+$/.test(q[1])).sort((a, b) => a[0] - b[0]), s = near.map(q => q[1]).join('').replace(/[\s.]/g, ''); return near.length && near[0][0] < 70 && near[0][0] > 40 && /^0[1-6]\d{1,2}$/.test(s) ? [+s[1], +s.slice(2)] : /^0[1-6]$/.test(s) && near[near.length - 1][0] < 110 && r.b.concat(...p.L.filter(q => Math.abs(q.y - r.y) < 3.4 && q !== r).map(q => q.b)).some(q => q[0] > 108 && /[a-z]{2}/i.test(q[1])) ? [+s[1], 0] : null; };
  const starts = (pages, max) => { const S = []; pages.forEach((p, n) => p.L.forEach((r, i) => { if (foot(p, r)) return; const k = number(p, i, max); if (!k || (S.length && S[S.length - 1].p === n && Math.abs(S[S.length - 1].y - r.y) < 4)) return; S.push({ p: n, y: r.y, q: k[0], n: k[1] }); })); return S; };

  /* is there something to read right at the bottom? If not, the edge of the page's frame is cut off */
  const deep = p => p.L.some(r => r.y > p.h - 76 && r.y < p.h - 51 && r.b.some(b => b[0] < 440));
  /* ---------------- the question paper ---------------- */
  G.splitPaper = (pages) => {
    const S = starts(pages, 120), out = [], FIG = {}, heads = {};
    pages.forEach((p, n) => p.L.forEach(r => { const t = join(body(p, r)), f = /^(?:Figure \d+ ?[a-c]?(?: continued)?(?: ?[–-] [^.:©]{2,110}?)?(?: (?=Figure \d)|$))+$/.test(t) && t.match(/Figure \d+/g), h = t.match(/^Question (\d)\s+(?!continues)(.+)/); if (f && n) new Set(f.map(x => +x.slice(7))).forEach(x => (FIG[x] = FIG[x] || []).push({ p: n, y: r.y })); if (h) heads[h[1]] = tidy(h[2]); }));
    const lead = (p, r) => /^(Study|Look at)\b.*\b(Figures?|Table|map|resources?)\b/i.test(join(body(p, r)));
    const end = pages.length;
    S.forEach((s, i) => {
      const nx = S[i + 1] || { p: s.p, y: pages[s.p].h - 50, last: 1 }, q = { q: s.q, n: s.n, id: '0' + s.q + (s.n ? '.' + s.n : '') };
      /* the "Study Figure 3…" part sits above the number, and may start on an earlier page */
      const pv = S[i - 1], L0 = []; for (let k = pv ? pv.p : s.p; k <= s.p; k++) pages[k].L.forEach(r => { if (!foot(pages[k], r) && lead(pages[k], r) && (!pv || k > pv.p || r.y > pv.y + 6) && (k < s.p || r.y < s.y - 6)) L0.push({ p: k, y: r.y }); });
      q.lead = L0[0] || null; q.at = { p: s.p, y: s.y }; out.push(q);
    });
    out.forEach((q, i) => {
      const nx = out[i + 1], stop = nx ? nx.lead || nx.at : null, P = pages, low = k => P[k].h - (deep(P[k]) ? 52 : 75), lim = k => stop && stop.p === k ? stop.y - 13 : low(k), upto = stop ? stop.p : Math.min(end - 1, q.at.p + 1);
      /* words of the question: from its number down to the marks */
      const rows = []; let mark = null; for (let k = q.at.p; k <= upto && !mark; k++) for (const r of P[k].L) { if (foot(P[k], r) || (k === q.at.p && r.y < q.at.y - 6) || r.y > lim(k)) continue; const b = body(P[k], r).filter(x => x[0] > 108 || (x[0] > 90 && !/^[\d.\s]+$/.test(x[1]))).filter(x => !(k === q.at.p && Math.abs(r.y - q.at.y) < 4 && x[0] < 120 && /^[\d.\s]+$/.test(x[1]))), t = join(b), m = join(r.b).match(/\[\s*(\d+)\s*marks?\s*\]/i); if (m) { q.m = +m[1]; mark = { p: k, y: r.y }; const rest = tidy(t.replace(/\[.*/, '')); if (rest) rows.push({ k, y: r.y, t: rest }); break; } if (!t || rule(b) || JUNK.test(t)) continue; rows.push({ k, y: r.y, t }); }
      /* in some papers the choices come before the marks */
      const A = rows.findIndex(r => /^A\s+\S/.test(r.t)), early = {}; if (A > 0) { let l = ''; for (const r of rows.slice(A)) { const m = r.t.match(/^([A-F])\s+(.+)/); if (m && m[1] === 'ABCDEF'[Object.keys(early).length]) early[l = m[1]] = m[2]; else if (l) early[l] += ' ' + r.t; } } const kE = Object.keys(early); if (kE.length >= 3) { rows.length = A; q.opts = kE.map(k => tidy(early[k])); }
      const num = !q.n && rows[0] && rows[0].t.match(/^(\d{1,2})\s+(?=[A-Z])/); if (num) { q.n = +num[1]; q.id = '0' + q.q + '.' + q.n; rows[0].t = rows[0].t.slice(num[0].length); }
      q.text = tidy(rows.map(r => r.t).join(' ')); q.gap = rows.some((r, j) => j && r.k === rows[j - 1].k && r.y - rows[j - 1].y > 48) || rows.length > 9;
      if (mark) { const r = P[mark.p].L.filter(r => r.y >= mark.y - 2 && r.y < mark.y + 30).map(r => join(r.b)).join(' '); q.sp = /SPaG|\+\s*3/.test(r) ? 3 : 0; }
      /* after the marks: options to choose from, or something to fill in */
      const after = []; if (mark) for (let k = mark.p; k <= upto; k++) P[k].L.forEach(r => { if (foot(P[k], r) || r.y > lim(k) || (k === mark.p && r.y <= mark.y + 2)) return; const b = body(P[k], r), t = join(b); if (/\+\s*3\s*SPaG/i.test(t)) return; after.push({ k, y: r.y, t, b, line: rule(b) }); });
      const real = after.filter(r => !r.line && !JUNK.test(r.t) && !/^_+/.test(r.t)), O = {}; let cur = ''; real.forEach(r => { const m = r.t.match(/^([A-F])\s+(.+)/); if (m && m[1] === 'ABCDEF'[Object.keys(O).length]) { cur = m[1]; O[cur] = m[2]; } else if (cur && r.b[0][0] > 125) O[cur] += ' ' + r.t; }); const kO = Object.keys(O);
      if (kO.length >= 3 && /\b(shade|circles?|circle only)\b/i.test(q.text + real.slice(0, 2).map(r => r.t).join(' '))) { q.opts = kO.map(k => tidy(O[k].replace(/_+/g, ''))); q.two = /\btwo\b/i.test(q.text) && /two\s+(?:circles|of|statements|reasons|features|landforms)/i.test(q.text) ? 1 : 0; q.grid = kO.some(k => !O[k].trim()); }
      if (kE.length >= 3) q.two = /\btwo\b/i.test(q.text) ? 1 : 0;
      else if (kO.length >= 3 && real.length <= 14 && q.m <= 2) { q.show = 1; }
      q.text = q.text.replace(/\s*Shade (?:one|two|three) circles? only\.?/i, '');
      /* a question in two parts (choose, then work out) is shown as it is in the paper */
      if (q.opts && (q.m > (q.two ? 2 : 1) || q.opts.some(o => /\b(What|Which|Answer|Calculate)\b.*[?.]$/.test(o)))) { q.opts = null; q.gap = true; }
      /* everything that belongs to it, as boxes cut out of the pages */
      const cut = []; const a = q.lead || q.at; for (let k = a.p; k <= upto; k++) { const top = k === a.p ? a.y - 16 : 60; let bot = lim(k); const rs = after.filter(r => r.k === k && r.y > top), first = rs.findIndex((r, j) => r.line && rs[j + 1] && rs[j + 1].line && rs[j + 1].y - r.y < 40); if (first >= 0) bot = Math.min(bot, rs[first].y - 14); if (k > q.at.p && !rs.some(r => !r.line && !JUNK.test(r.t))) { if (k > (mark || q.at).p) break; } if (bot - top > 14) cut.push([k + 1, 42, top, 538, bot]); if (first >= 0 && k >= q.at.p) break; } q.cut = cut;
      /* fill-in parts: a table, a paragraph or a graph below the marks */
      if (!q.opts && mark && real.length && !/^(?:Advantage|Disadvantage|\d|[A-Za-z ]{1,24})\s*_*$/.test(real[0].t)) { const k = mark.p, c = cut.find(c => c[0] === k + 1); if (c && c[4] - mark.y > 24) q.fill = [[k + 1, 42, mark.y + 6, 538, c[4]]].concat(cut.filter(c => c[0] > k + 1)); }
      /* what to do with the figure, and the figures it names */
      if (q.lead) { const k = q.lead.p, R = P[k].L.filter(r => r.y >= q.lead.y - 2 && !foot(P[k], r) && !(k === q.at.p && r.y > q.at.y - 6)), T = []; for (const r of R) { const t = join(body(P[k], r)); if (/^Figures? \d+( and Figure \d+)?( continued)?$/.test(t)) break; T.push(t); if (/[.]$/.test(t) || T.length > 3) break; } q.intro = tidy(T.join(' ')); }
      const W = (q.intro || '') + ' ' + q.text, F = new Set(); (W.match(/Figures? \d+(?:\s*(?:,|and|to)\s*(?:Figure )?\d+)*/g) || []).forEach(x => { const d = x.match(/\d+/g).map(Number); if (/\bto\b/.test(x) && d.length === 2) for (let z = d[0]; z <= d[1]; z++) F.add(z); else d.forEach(z => F.add(z)); }); q.figs = Array.from(F);
    });
    /* each figure in the paper, from its title down to the next question */
    const figs = {}; Object.keys(FIG).forEach(f => { figs[f] = FIG[f].map(s => { const B = out.flatMap(q => [q.at, q.lead]).filter(Boolean).concat(Object.values(FIG).flat()).filter(b => b.p === s.p && b.y > s.y + 20).map(b => b.y), p = pages[s.p]; return [s.p + 1, 42, s.y - 14, 538, Math.min(p.h - (deep(p) ? 52 : 75), ...B.map(y => y - 14))]; }); });
    /* pictures that AQA took out of the free copy */
    const gone = []; pages.forEach(p => { const t = p.L.map(r => join(r.b)).join(' '); (t.match(/Figure \d+[a-c]?\s+(?:is not|cannot be) reproduced here|used in Figure \d+ cannot be reproduced/gi) || []).forEach(x => gone.push(+x.match(/\d+/)[0])); if (/cannot be reproduced here|third-party copyright restrictions/i.test(t) && !/Figure \d+[^.]{0,30} cannot be reproduced/i.test(t)) { const f = t.match(/Figure (\d+)/); if (f) gone.push(+f[1]); } });
    return { heads, qs: out.filter(q => q.m), figs, gone: Array.from(new Set(gone)) };
  };

  /* ---------------- an insert or booklet: which pages show which figure ---------------- */
  /* a booklet says on its cover which pages each figure is on. A map key says which figures it is for. key: a key that names no figure */
  G.splitInsert = pages => {
    const figs = {}, put = (f, n) => { const L = figs[f] = figs[f] || []; if (!L.includes(n)) L.push(n); }, R = p => p.L.map(r => join(r.b)), all = s => { const o = []; (s.match(/Figures?\s*\d+(?:\s*(?:,|and|to|&)\s*(?:Figure\s*)?\d+)*/g) || []).forEach(x => o.push(...x.match(/\d+/g).map(Number))); return o; };
    const cover = R(pages[0]).join(' '); (cover.match(/Figure \d+\s*[–-].*?pages?\s*\d+(?:\s*[–-]\s*\d+)?/g) || []).forEach(x => { const f = +x.match(/\d+/)[0], m = x.match(/pages?\s*(\d+)(?:\s*[–-]\s*(\d+))?$/); for (let n = +m[1]; n <= +(m[2] || m[1]); n++) if (pages[n - 1]) put(f, n); });
    pages.forEach((p, n) => { if (!n) return; const T = R(p).concat(p.side || []).filter(t => !/^(Permission|Figures? \d+:|Acknowledg)/.test(t)); let hit = 0; T.forEach(t => { if (/^Figures? \d+/.test(t) && t.length < 70 || /\bkey\b.*\bFigure/i.test(t)) all(t).forEach(f => { put(f, n + 1); hit = 1; }); }); if (!hit && T.slice(0, 4).some(t => /\bkey\b.*\b(map|OS)\b/i.test(t))) put('key', n + 1); });
    return figs;
  };

  /* ---------------- the mark scheme ---------------- */
  G.splitScheme = pages => {
    const S = starts(pages, 125).filter((s, i, A) => !i || s.q > A[i - 1].q || (s.q === A[i - 1].q && s.n > A[i - 1].n)), out = {};
    S.forEach((s, i) => { const nx = S[i + 1], box = [], rows = []; const last = nx ? nx.p : Math.min(pages.length - 1, s.p + 3);
      /* the question's own words can start a line above the number */
      const up = (k, y) => { const R = pages[k].L.filter(r => r.y < y && r.y > y - 16 && r.b.some(b => b[0] > 128)); return R.length ? R[0].y - 12 : y - 12; };
      for (let k = s.p; k <= last; k++) { const p = pages[k], top = k === s.p ? up(k, s.y) : 58, bot = nx && nx.p === k ? up(k, nx.y) : p.h - 48; if (bot - top < 16) continue; if (k > s.p && !nx && !p.L.some(r => r.y > 60 && r.y < p.h - 50)) break; box.push([k + 1, 34, top, p.w - 20, bot]); p.L.forEach(r => { if (r.y > top && r.y < bot) rows.push(join(r.b.filter(b => b[0] > 97 && !(b[0] > 490 && /^\d+$/.test(b[1].trim())) && !(b[0] < 125 && /^[\d.\s]+$/.test(b[1]))))); }); }
      const T = rows.filter(Boolean), m = pages[s.p].L.filter(r => Math.abs(r.y - s.y) < 18).flatMap(r => r.b).filter(b => b[0] > 500 && /^\d+$/.test(b[1].trim())).map(b => +b[1])[0], a = T; out['0' + s.q + (s.n ? '.' + s.n : '')] = { box, m, t: a }; });
    return out;
  };
  /* the right letters for a question with choices. null if the mark scheme isn't clear: then you mark it yourself */
  const flat = s => s.toLowerCase().replace(/[^a-z0-9%.]/g, '').replace(/\.$/, '');
  const bare = t => t.replace(/\(?\d+ marks?\)?.*/, '').replace(/\(1\)\s*$/, '');
  const near = (a, b) => { const A = new Set(a.toLowerCase().match(/[a-z0-9.]+/g)), B = Array.from(new Set(b.toLowerCase().match(/[a-z0-9.]+/g))); return B.length > 3 && B.filter(w => A.has(w)).length >= B.length * .85; };
  G.keyOf = (q, ms) => {
    if (!q.opts || q.grid || !ms) return null; const need = q.two ? 2 : 1, K = new Set(), O = q.opts.map(flat);
    ms.t.map(bare).forEach(t => { const m = t.match(/^([A-F])\s*[.:)–-]?\s*(.*)$/), i = m ? 'ABCDEF'.indexOf(m[1]) : -1; if (m && O[i] !== undefined && (!m[2].trim() || (flat(m[2]).length > 1 && (O[i].startsWith(flat(m[2])) || near(m[2], q.opts[i]))))) K.add(m[1]); });
    if (K.size !== need) { K.clear(); ms.t.forEach(t => O.forEach((o, i) => { if (o && flat(t.replace(/^[A-F][.\s]+/, '').replace(/\(?\d+ marks?\)?.*/, '')) === o) K.add('ABCDEF'[i]); })); }
    return K.size === need ? Array.from(K).sort() : null;
  };
  if (typeof module !== 'undefined') module.exports = G;
})();
