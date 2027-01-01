/* The home screen, and today's list for the mocks: 30 to 40 minutes, chosen from the weakest topics. It ticks itself off. */
(function () {
  const G = window.G, { $$ } = G, { show, on, n1 } = G.ui;
  G.mockDate = m => (G.S.dates || {})[m.id] || m.d;
  const daysTo = m => { const [y, mo, d] = G.mockDate(m).split('-').map(Number); return Math.round(Date.UTC(y, mo - 1, d) / 864e5 - G.day()); };
  const nextMocks = () => { const L = G.MOCKS.map(m => [m, daysTo(m)]).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1]); return L.filter(x => x[1] === L[0][1]); };
  /* how well a topic is going, from 0 to 1. Not tried yet counts as weak */
  const skill = t => { let ok = 1, n = 3; Object.keys(G.S.prac.log).forEach(id => { const m = G.META[id]; if (m && m.t === t) G.S.prac.log[id].tries.slice(-2).forEach(x => { n++; ok += x.ok && !x.h ? 1 : 0; }); }); return ok / n; };
  const topicsFor = () => { const M = nextMocks(), P = M.length ? M.flatMap(x => x[0].t) : [0, 1, 2, 3], B = G.builtTopics().filter(t => G.S.mock[t.id]), L = B.filter(t => P.includes(t.paper)); return L.some(t => t.paper) ? L : B; };
  /* the topics for the next mock. Case studies and diagrams on today's list come from these */
  G.nowTopics = () => topicsFor().map(t => t.id);
  const nowFirst = (L, t) => { const N = G.nowTopics(), A = L.filter(x => N.includes(t(x))); return A.length ? A : L; };
  function make() {
    const d = G.day(), old = G.S.plan || {}, L = topicsFor(), list = [], big = L.filter(t => t.paper && t.id !== 'fieldwork'), last = old.last || []; if (!L.length) { G.S.plan = { day: d, list: [], last }; return; }
    const weak = (A, no) => A.slice().sort((a, b) => (no.includes(a.id) ? 1 : 0) - (no.includes(b.id) ? 1 : 0) || skill(a.id) - skill(b.id) || (b.first ? 1 : 0) - (a.first ? 1 : 0))[0];
    const a = weak(big.length ? big : L, last), b = weak(L.filter(t => t !== a && !t.paper || t.id === 'fieldwork').concat(L.length < 3 ? L : []), last) || a, c = weak(big.filter(t => t !== a), last.concat(b.id)) || a;
    if (G.due().length) list.push({ k: 'due', n: 'Try these again', m: 5 });
    if (G.CARDS[a.id] && (G.S.cards[a.id] || 0) < G.CARDS[a.id].length) list.push({ k: 'learn', t: a.id, n: 'Learn: ' + a.name, m: 5 });
    list.push({ k: 'six', t: a.id, n: '6 questions: ' + a.name, m: 9 }, { k: 'six', t: b.id, n: '5 questions: ' + b.name, c: 5, m: 6 });
    const w = (c.id !== a.id && G.ids({ t: c.id }).some(id => G.META[id].w) ? c : a), pl = nowFirst(G.weakPlaces(), x => G.PLACES[x].t)[0], dr = nowFirst(G.weakPics(), x => G.PIC[x].t)[0]; if (pl) list.push({ k: 'facts', p: pl, n: 'Facts check: ' + G.PLACES[pl].name, m: 3 });
    if (d % 2 || !dr) list.push({ k: 'which', n: 'Which place?', m: 4 }); else list.push({ k: 'draw', p: dr, n: 'Draw it: ' + G.PIC[dr].name, m: 5 });
    const have = G.S.past.have || [], r = have.includes(w.id) ? w : have.includes(a.id) ? a : 0; if (r && d % 2) list.push({ k: 'real', t: r.id, n: '2 real questions: ' + r.name, m: 8 });
    else if (G.ids({ t: w.id }).some(id => G.META[id].w)) list.push({ k: 'long', t: w.id, n: 'One written answer: ' + w.name, m: 7 });
    list.forEach((x, i) => { x.id = d + '-' + i; }); G.S.plan = { day: d, list, last: [a.id, c.id] };
  }
  G.today = () => { const sig = G.TOPICS.map(t => G.S.mock[t.id] ? 1 : 0).join(''); if (G.S.plan.day !== G.day() || G.S.plan.sig !== sig && !G.S.plan.list.some(x => x.done)) { make(); G.S.plan.sig = sig; G.save(); } return G.S.plan.list; };
  G.tick = id => { const x = (G.S.plan.list || []).find(y => y.id === id); if (x) x.done = 1; };
  const DO = {
    due: x => { const L = G.due().slice(0, 5); if (!L.length) { x.done = 1; G.save(); return G.home(); } G.begin(L, x.n, x.id); },
    learn: x => G.learn(x.t, x.id), six: x => G.begin(G.choose(G.ids({ t: x.t }).filter(id => G.META[id].u !== 'mine' && (G.META[id].m < 6)), x.c || 6), G.topicOf(x.t).name, x.id),
    facts: x => G.facts(x.p, x.id), real: x => G.pastTask(x.t, x.id), which: x => G.which(x.id), draw: x => G.drawIt(x.p, x.id),
    long: x => { const L = G.ids({ t: x.t }).filter(id => G.META[id].w && G.META[id].m >= 4); G.begin(G.choose(L.length ? L : G.ids({ t: x.t }).filter(id => G.META[id].w), 1), 'Written answer', x.id); }
  };
  const I = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const TILE = { pick: ['Topic Practice', I('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>')], papers: ['Past Papers', I('<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7"/>')], field: ['My fieldwork', I('<path d="M4 20l5-14 4 8 3-5 4 11zM17 5h.1"/>')], mine: ['My questions', I('<path d="M4 6h10M4 12h10M4 18h6M17 11l2 2 3-4"/>')],
    learn: ['Learning cards', I('<rect x="3" y="7" width="13" height="13" rx="2"/><path d="M8 4h11a2 2 0 0 1 2 2v11"/>')], places: ['Case studies', I('<path d="M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>')], methods: ['How to answer', I('<path d="M5 20l1-5L17 4l3 3L9 18z"/>')],
    facts: ['Facts check', I('<path d="M4 12l5 5L20 6"/>')], which: ['Which place?', I('<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>')], draw: ['Draw it', I('<path d="M3 19q4-12 8-6t9-8M17 5h3v3"/>')] };
  const ISLE = '<svg viewBox="0 0 104 68" aria-hidden="true"><rect width="104" height="68" fill="#A9D3DE"/><path d="M0 47h104v21H0z" fill="#3F86A6"/><path d="M12 47L22 33 34 15l6 5 6-4 12 17 20 2 14 12z" fill="#8FB86A"/><path d="M34 15l6 5 6-4 6 9-7 1-5-3-5 4-5-3z" fill="#F4F1E6"/><path d="M12 47h80l-5 9H18z" fill="#B98A5E"/><path d="M15 51h74l-2 3H17z" fill="#8C5F40"/><path d="M50 30q8 5 2 9t4 8h7q-7-5-1-9t-6-8z" fill="#5FB0CB"/><path d="M68 38h9v7h-9z" fill="#F4EBD8"/><path d="M66 39l6.500-6 6.500 6z" fill="#E4685A"/><path d="M28 44v-4M28 32l5 9H23zM36 45v-3M36 35l4 7h-8z" fill="#3E7D4A" stroke="#6B4A30"/></svg>';
  G.home = function () {
    const M = nextMocks(), cur = G.S.prac.cur, L = G.today(), nx = L.find(x => !x.done), left = L.filter(x => !x.done).reduce((s, x) => s + x.m, 0), half = G.S.fc ? ['fc', 'Carry on', 'Facts check: ' + G.PLACES[G.S.fc.id].name] : G.S.wh ? ['wh', 'Carry on', 'Which place?'] : G.S.dr ? ['dr', 'Carry on', 'Draw it: ' + G.PIC[G.S.dr.id].name] : 0;
    const main = cur ? ['go', 'Carry on', `${cur.name}. Question ${Math.min(cur.at + 1, cur.q.length)} of ${cur.q.length}`] : half || (nx ? ['next', L.some(x => x.done) ? 'Next' : 'Start', nx.n] : ['mix', 'Do a few more', '6 mixed questions']);
    const tile = k => G[k === 'pick' ? 'pick' : { draw: 'drawIt' }[k] || k] ? `<button type="button" class="tile t-${k}" data-a="t_${k}"><i>${TILE[k][1]}</i><b>${TILE[k][0]}</b></button>` : '';
    const e = show('home', `<div class="sky" aria-hidden="true">${G.scene()}</div><div class="logo"><h1>GeoQuest</h1><button type="button" class="ib" data-a="set" aria-label="Settings">${G.ICON.cog}</button></div>
      ${M.length ? `<section class="card mock"><b>${M[0][1] === 0 ? 'Today' : n1(M[0][1], 'day')}</b><span>${M[0][1] === 0 ? '' : 'until '}${M.map(x => x[0].name).join(' and ')}</span></section>` : ''}
      <button type="button" class="btn main big" data-a="${main[0]}"><b>${main[1]}</b><small>${G.esc(main[2])}</small></button>
      ${L.length ? `<section class="card today"><h2>Today’s list <small>${left ? `About ${left} minutes left` : 'All done'}</small></h2><ol>${L.map((x, i) => `<li><button type="button" class="tsk ${x.done ? 'done1' : ''}" data-i="${i}"><i>${x.done ? G.ICON.tick : ''}</i><span>${G.esc(x.n)}</span><small>${x.m} min</small></button></li>`).join('')}</ol></section>` : ''}
      ${G.isle ? `<button type="button" class="tile t-isle" data-a="isle"><i class="ipic">${ISLE}</i><span><b>My island</b><small>Build a town by a river</small></span></button>` : ''}
      <h2>Practise</h2><div class="tl">${['pick', 'papers', 'field', Object.keys(G.S.prac.log).length || G.pastDone().length ? 'mine' : ''].filter(Boolean).map(tile).join('')}</div><h2>Learn</h2><div class="tl">${['learn', 'places', 'methods'].map(tile).join('')}</div><h2>Games</h2><div class="tl">${['facts', 'which', 'draw'].map(tile).join('')}</div>`);
    const run = x => { G.S.prac.cur = null; G.S.fc = G.S.wh = G.S.dr = null; DO[x.k](x); };
    $$('.tsk', e).forEach(b => b.onclick = () => run(L[+b.dataset.i]));
    const o = { isle: () => G.isle(), set: G.settings, go: G.run, next: () => run(nx), mix: () => G.begin(G.choose(G.ids({}).filter(id => G.META[id].m < 6 && G.META[id].u !== 'mine'), 6), 'Mixed questions'), fc: () => G.facts(G.S.fc.id), wh: () => G.which(), dr: () => G.drawIt(G.S.dr.id) };
    Object.keys(TILE).forEach(k => { o['t_' + k] = () => { if (k === 'draw') { G.S.dr = null; G.drawIt(); } else if (k === 'facts') { G.S.fc = null; G.facts(); } else G[k](); }; }); on(e, o);
  };
})();
