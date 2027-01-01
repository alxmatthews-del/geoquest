/* Learning: short cards, case studies on one page, and how to answer each kind of question. */
(function () {
  const G = window.G, { $$, T } = G, { show, top, on, n1 } = G.ui;
  const onMock = L => L.filter(x => G.S.mock[x]).concat(L.filter(x => !G.S.mock[x]));

  /* ---------------- learning cards ---------------- */
  G.learn = function (t, task) {
    if (!t) {
      const e = show('pick', top('Learning cards') + onMock(Object.keys(G.CARDS)).map(id => { const n = G.CARDS[id].length, i = G.S.cards[id] || 0; return `<button type="button" class="row" data-t="${id}"><b>${G.topicOf(id).name}</b><span>${i >= n ? 'Done' : i ? `Card ${i + 1} of ${n}` : n1(n, 'card')}</span></button>`; }).join(''));
      $$('.row', e).forEach(b => b.onclick = () => { if (G.S.cards[b.dataset.t] >= G.CARDS[b.dataset.t].length) G.S.cards[b.dataset.t] = 0; G.learn(b.dataset.t); }); return on(e, { home: G.home });
    }
    const L = G.CARDS[t], i = Math.min(G.S.cards[t] || 0, L.length); if (task) G.S.lt = task;
    if (i >= L.length) {
      if (G.S.lt) { G.tick(G.S.lt); G.S.lt = 0; } G.save(); const e = show('end', `<div class="card done"><h1>Done</h1><p>You’ve read all the ${G.topicOf(t).name} cards.</p></div><div class="foot"><button type="button" class="btn main" data-a="try">Try 6 questions</button><button type="button" class="lnk" data-a="home">Home</button></div>`);
      return on(e, { home: G.home, try: () => G.begin(G.choose(G.ids({ t }), 6), G.topicOf(t).name) });
    }
    const c = L[i], go = k => { G.S.cards[t] = k; G.save(); G.learn(t); }, e = show('learn', `<header class="top"><button type="button" class="ib" data-a="home" aria-label="Home">${G.ICON.home}</button><h1>${G.topicOf(t).name}</h1><span class="count">Card ${i + 1} of ${L.length}</span></header><section class="card lc"><div class="fig">${c[2]()}</div><h2>${c[0]}</h2><p>${T(c[1]).replace(/\n/g, '<br>')}</p></section><div class="foot"><button type="button" class="btn main" data-a="on">${i === L.length - 1 ? 'Finish' : 'Next card'}</button>${i ? '<button type="button" class="lnk" data-a="prev">Back</button>' : ''}</div>`);
    on(e, { home: () => { G.S.lt = 0; G.home(); }, on: () => go(i + 1), prev: () => go(i - 1) });
  };

  /* ---------------- case studies: everything on one page. ask: the question, kept at the top while you read ---------------- */
  G.partsOf = p => [p.c, p.e, p.r, p.g].filter(Boolean);
  const places = () => Object.values(G.PLACES).filter(p => G.topicOf(p.t));
  const page = p => `<div class="ppic"><div class="fig">${G.scenePic(p.pic || p.id)}</div><div class="fig">${G.placeMap(p.id)}</div></div><p><b>${p.who}</b></p><p>${p.where}</p><p>${p.when}</p><div class="facts">${p.f.map(x => `<div><small>${x[0]}</small><b>${x[1]}</b></div>`).join('')}</div>${G.partsOf(p).map((L, k) => `<section><h2>${p.heads[k]}</h2><ul>${L.map(x => `<li>${x.replace(/^(Primary|Secondary|Immediate|Long-term|Social|Economic|Environmental|Problem|Producers|Consumers|Decomposers|Water|Energy|Waste|Natural increase)[^:]*:/, '<b>$&</b>')}</li>`).join('')}</ul></section>`).join('')}<section class="use"><h2>Use it for</h2><ul>${p.use.map(x => `<li>${x}</li>`).join('')}</ul></section>`;
  G.openPlaces = function (ids, back, ask) {
    let k = 0; const draw = () => { const p = G.PLACES[ids[k]], e = show('place', `<div class="stick"><header class="top"><button type="button" class="ib" data-a="back" aria-label="Back">${G.ICON.x}</button><h1>${p.name}</h1></header>${ask || ''}${ids.length > 1 ? `<div class="chips">${ids.map((x, i) => `<button type="button" class="chip" data-i="${i}" aria-pressed="${i === k}">${G.PLACES[x].name}</button>`).join('')}</div>` : ''}</div><article class="card pl">${page(p)}</article><div class="foot"><button type="button" class="btn main" data-a="back">${ask ? 'Back to my question' : 'Back'}</button>${ask ? '' : '<button type="button" class="lnk" data-a="facts">Check I know it</button>'}</div>`);
      $$('.chip', e).forEach(b => b.onclick = () => { k = +b.dataset.i; draw(); }); on(e, { back, facts: () => G.facts(p.id) }); }; draw();
  };
  G.places = function () {
    const e = show('pls', top('Case studies') + `<div class="tiles">${places().map(p => `<button type="button" class="card tap pt" data-p="${p.id}"><span class="th">${G.scenePic(p.pic || p.id)}</span><b>${p.name}</b><span>${p.who}</span></button>`).join('')}</div>`);
    $$('.pt', e).forEach(b => b.onclick = () => G.openPlaces([b.dataset.p], G.places)); on(e, { home: G.home });
  };
  G.allPlaces = places;

  /* ---------------- how to answer ---------------- */
  G.methods = function () {
    const e = show('pick', top('How to answer') + G.METHODS.map(m => `<button type="button" class="row" data-m="${m.id}"><b>${m.name}</b><span>${m.say}</span></button>`).join('') + '<button type="button" class="row" data-a="cmd"><b>Command words</b><span>What the first word tells you to do.</span></button>');
    $$('[data-m]', e).forEach(b => b.onclick = () => G.method(b.dataset.m)); on(e, { home: G.home, cmd: () => { const r = show('pick', top('Command words', 'back') + `<dl class="card cmd">${Object.keys(G.COMMANDS).map(k => `<div><dt>${k}</dt><dd>${G.COMMANDS[k]}</dd></div>`).join('')}</dl>`); on(r, { back: G.methods }); } });
  };
  G.method = function (id) {
    const m = G.METHODS.find(x => x.id === id), e = show('pick', top(m.name, 'back') + `<p class="ask">${m.say}</p><ol class="steps">${m.steps.map((s, i) => `<li><b>${i + 1}. ${s[0]}</b><p class="out">${s[1]}</p></li>`).join('')}</ol><div class="foot"><button type="button" class="btn main" data-a="see">Show me on a real question</button><button type="button" class="lnk" data-a="try">Let me try one</button></div>`), L = () => G.rng(G.seed()).shuffle(m.ex);
    on(e, { back: G.methods, see: () => G.teach(G.question(m.ex[0], 1), () => G.method(id)), try: () => G.begin([L().sort((a, b) => (G.S.prac.log[a] ? 1 : 0) - (G.S.prac.log[b] ? 1 : 0))[0]], m.name) });
  };
})();
